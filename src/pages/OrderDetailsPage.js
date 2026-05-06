import { createPageShell } from "../components/ui/PageShell";

export function renderOrderDetailsPage({ params }) {
  const page = createPageShell({
    title: `Заказ ${params.id}`,
    description: "Статус, трек-номер и состав заказа."
  });

  const status = document.createElement("p");
  status.className = "order-status";
  status.textContent = "Статус: Передан в доставку";

  const tracking = document.createElement("a");
  tracking.className = "order-tracking";
  tracking.href = "https://www.pochta.ru/tracking";
  tracking.target = "_blank";
  tracking.rel = "noreferrer";
  tracking.textContent = "Трек-номер: RU123456789";

  const content = document.createElement("p");
  content.className = "order-content";
  content.textContent = "Состав: Racer Pro (42) x1";

  page.append(status, tracking, content);
  return page;
}
