import { createPageShell } from "../components/ui/PageShell";
import { renderButton } from "../components/ui/Button";
import { navigateTo } from "../utils/navigation";

function generateOrderId() {
  return `SU-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function renderOrderSuccessPage() {
  const page = createPageShell({
    title: "Заказ подтвержден",
    description: "Мы отправили письмо с деталями заказа на ваш email."
  });

  const orderId = document.createElement("p");
  orderId.className = "order-id";
  orderId.textContent = `Номер заказа: ${generateOrderId()}`;

  const buttons = document.createElement("div");
  buttons.className = "actions-row";
  buttons.append(
    renderButton({
      text: "К заказам",
      variant: "secondary",
      onClick: () => navigateTo("/account/orders")
    }),
    renderButton({
      text: "На главную",
      onClick: () => navigateTo("/")
    })
  );

  page.append(orderId, buttons);
  return page;
}
