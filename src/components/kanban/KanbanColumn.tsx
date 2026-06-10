import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { KanbanCard } from "./KanbanCard";

interface KanbanColumnProps {
  id: string;
  title: string;
  count: number;
  cards: {
    id: string;
    name: string;
    email: string;
    skills: string[];
    aiScore?: number;
  }[];
  onCardClick: (id: string) => void;
}

export function KanbanColumn({ id, title, count, cards, onCardClick }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  const columnColors: Record<string, string> = {
    sin_analizar: "bg-neutral-50 border-neutral-200",
    potencial: "bg-blue-50 border-blue-200",
    destacado: "bg-green-50 border-green-200",
    descartado: "bg-red-50 border-red-200",
  };

  const titleColors: Record<string, string> = {
    sin_analizar: "text-neutral-700",
    potencial: "text-blue-700",
    destacado: "text-green-700",
    descartado: "text-red-700",
  };

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-lg border-2 ${columnColors[id]} ${isOver ? "ring-2 ring-primary ring-offset-2" : ""} h-full min-h-[500px]`}
    >
      <div className="p-3 border-b border-inherit">
        <div className="flex items-center justify-between">
          <h3 className={`font-semibold ${titleColors[id]}`}>{title}</h3>
          <span className="bg-white text-xs font-medium px-2 py-1 rounded-full border shadow-sm">
            {count}
          </span>
        </div>
      </div>
      <div className="flex-1 p-3 space-y-2 overflow-y-auto">
        <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          {cards.map((card) => (
            <KanbanCard
              key={card.id}
              id={card.id}
              name={card.name}
              email={card.email}
              skills={card.skills}
              aiScore={card.aiScore}
              onClick={() => onCardClick(card.id)}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
