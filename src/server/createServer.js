import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createInMemoryProductsRepository } from "./repositories/inMemoryProductsRepository.js";
import { createInMemoryUsersRepository } from "./repositories/inMemoryUsersRepository.js";
import {
  validateCreateProduct,
  validateUpdateProduct
} from "./validation/productsValidation.js";
import {
  validateLoginPayload,
  validateRegisterPayload
} from "./validation/authValidation.js";
import { requireAuth, requireRole } from "./middleware/authMiddleware.js";
import { errorHandler } from "./middleware/errorMiddleware.js";
import { createRequestLogger } from "./middleware/requestLogMiddleware.js";
import { asyncHandler } from "./utils/asyncHandler.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
  ValidationError
} from "./errors/httpErrors.js";

const defaultProducts = [
  { id: 1, name: "Racer Pro", price: 10990, sport: "running", brand: "StepUp", isActive: true },
  { id: 2, name: "Gym Flex", price: 8990, sport: "gym", brand: "Bold Sport", isActive: true }
];

const sportsCatalog = [
  { id: "running", label: "Бег" },
  { id: "gym", label: "Зал" },
  { id: "fitness", label: "Фитнес" },
  { id: "casual", label: "Повседневная" }
];

function toIntId(rawId) {
  const parsed = Number.parseInt(rawId, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function createCorsOptions(corsOrigins) {
  if (!corsOrigins || corsOrigins.length === 0) {
    return { origin: true };
  }

  return {
    origin(origin, callback) {
      if (!origin || corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("CORS blocked for this origin."));
    }
  };
}

export function createServer({
  repository = createInMemoryProductsRepository(defaultProducts),
  usersRepository = createInMemoryUsersRepository(),
  jwtSecret = "dev_jwt_secret_dev_jwt_secret_12345",
  jwtExpiresIn = "1d",
  corsOrigins = []
} = {}) {
  const app = express();
  const authRequired = requireAuth({ jwtSecret, usersRepository });

  app.use(createRequestLogger());
  app.use(cors(createCorsOptions(corsOrigins)));
  app.use(express.json());

  app.get("/api/health", (_request, response) => {
    response.status(200).json({ status: "ok" });
  });

  app.get("/api/sports", (_request, response) => {
    response.status(200).json({ data: sportsCatalog });
  });

  app.post(
    "/api/auth/register",
    asyncHandler(async (request, response, next) => {
      const errors = validateRegisterPayload(request.body);
      if (errors.length > 0) {
        return next(new ValidationError(errors));
      }

      const normalizedEmail = request.body.email.trim().toLowerCase();
      const existingUser = usersRepository.findByEmail(normalizedEmail);
      if (existingUser) {
        return next(new ConflictError("User with this email already exists."));
      }

      const passwordHash = await bcrypt.hash(request.body.password, 10);
      const createdUser = usersRepository.create({
        email: normalizedEmail,
        passwordHash,
        role: "user"
      });

      const token = jwt.sign(
        { role: createdUser.role },
        jwtSecret,
        { subject: String(createdUser.id), expiresIn: jwtExpiresIn }
      );

      return response.status(201).json({
        data: {
          user: {
            id: createdUser.id,
            email: createdUser.email,
            role: createdUser.role
          },
          token
        }
      });
    })
  );

  app.post(
    "/api/auth/login",
    asyncHandler(async (request, response, next) => {
      const errors = validateLoginPayload(request.body);
      if (errors.length > 0) {
        return next(new ValidationError(errors));
      }

      const normalizedEmail = request.body.email.trim().toLowerCase();
      const user = usersRepository.findByEmail(normalizedEmail);
      if (!user) {
        return next(new UnauthorizedError("Invalid email or password."));
      }

      const isValidPassword = await bcrypt.compare(request.body.password, user.passwordHash);
      if (!isValidPassword) {
        return next(new UnauthorizedError("Invalid email or password."));
      }

      const token = jwt.sign(
        { role: user.role },
        jwtSecret,
        { subject: String(user.id), expiresIn: jwtExpiresIn }
      );

      return response.status(200).json({
        data: {
          user: {
            id: user.id,
            email: user.email,
            role: user.role
          },
          token
        }
      });
    })
  );

  app.get("/api/auth/me", authRequired, (request, response) => {
    const user = usersRepository.findById(request.auth.userId);
    return response.status(200).json({
      data: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    });
  });

  app.get("/api/products", (_request, response) => {
    response.status(200).json({ data: repository.list() });
  });

  app.get("/api/products/:id", (request, response, next) => {
    const id = toIntId(request.params.id);
    if (id === null) {
      return next(new BadRequestError("Invalid product id."));
    }

    const product = repository.findById(id);
    if (!product) {
      return next(new NotFoundError("Product not found."));
    }

    return response.status(200).json({ data: product });
  });

  app.post("/api/products", authRequired, requireRole("admin"), (request, response, next) => {
    const errors = validateCreateProduct(request.body);
    if (errors.length > 0) {
      return next(new ValidationError(errors));
    }

    const created = repository.create(request.body);
    return response.status(201).json({ data: created });
  });

  app.put("/api/products/:id", authRequired, requireRole("admin"), (request, response, next) => {
    const id = toIntId(request.params.id);
    if (id === null) {
      return next(new BadRequestError("Invalid product id."));
    }

    const errors = validateUpdateProduct(request.body ?? {});
    if (errors.length > 0) {
      return next(new ValidationError(errors));
    }

    const updated = repository.update(id, request.body);
    if (!updated) {
      return next(new NotFoundError("Product not found."));
    }

    return response.status(200).json({ data: updated });
  });

  app.delete("/api/products/:id", authRequired, requireRole("admin"), (request, response, next) => {
    const id = toIntId(request.params.id);
    if (id === null) {
      return next(new BadRequestError("Invalid product id."));
    }

    const removed = repository.remove(id);
    if (!removed) {
      return next(new NotFoundError("Product not found."));
    }

    return response.status(204).send();
  });

  app.use((_request, _response, next) => {
    next(new NotFoundError("Route not found."));
  });

  app.use(errorHandler);

  return app;
}
