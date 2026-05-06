import { createPageShell } from "../components/ui/PageShell";
import { renderButton } from "../components/ui/Button";
import { navigateTo } from "../utils/navigation";
import { orderStatuses } from "../utils/mockData";
import { appendWithFragment } from "../utils/dom";

const demoOrders = [
  { id: "SU-120001", date: "2026-04-19", status: orderStatuses[2], total: "12 990 ₽" },
  { id: "SU-120002", date: "2026-04-16", status: orderStatuses[1], total: "8 990 ₽" }
];

export function renderOrdersPage() {
  const page = createPageShell({
    title: "Мои заказы",
    description: "Список заказов с датой, статусом и суммой."
  });

  const list = document.createElement("section");
  list.className = "orders-list";

  const cards = demoOrders.map((order) => {
    const card = document.createElement("article");
    card.className = "order-card";

    const title = document.createElement("h3");
    title.textContent = order.id;

    const info = document.createElement("p");
    info.textContent = `${order.date} • ${order.status} • ${order.total}`;

    const details = renderButton({
      text: "Детали",
      variant: "secondary",
      onClick: () => navigateTo(`/account/orders/${order.id}`)
    });

    card.append(title, info, details);
    return card;
  });
  appendWithFragment(list, cards);

  page.append(list);
  return page;
}
