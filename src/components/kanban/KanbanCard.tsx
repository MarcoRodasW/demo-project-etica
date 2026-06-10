import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Star, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface KanbanCardProps {
  id: string;
  name: string;
  email: string;
  skills: string[];
  aiScore?: number;
  onClick: () => void;
}

export function KanbanCard({ id, name, email, skills, aiScore, onClick }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className="p-3 cursor-pointer hover:shadow-md transition-shadow group"
      onClick={onClick}
    >
      <div className="flex items-start gap-2">
        <div
          {...attributes}
          {...listeners}
          className="mt-1 cursor-grab active:cursor-grabbing text-neutral-400 hover:text-neutral-600"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-semibold text-sm truncate">{name}</h4>
            {aiScore !== undefined && (
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-3 h-3 fill-current" />
                <span className="text-xs font-medium">{aiScore}</span>
              </div>
            )}
          </div>
          <p className="text-xs text-neutral-500 truncate">{email}</p>
          <div className="flex items-center gap-1 mt-2 flex-wrap">
            {skills.slice(0, 3).map((skill) => (
              <Badge key={skill} variant="secondary" className="text-xs px-1.5 py-0">
                {skill}
              </Badge>
            ))}
            {skills.length > 3 && (
              <Badge variant="outline" className="text-xs px-1.5 py-0">
                +{skills.length - 3}
              </Badge>
            )}
          </div>
        </div>
        <FileText className="w-4 h-4 text-neutral-400 shrink-0 mt-1" />
      </div>
    </Card>
  );
}
