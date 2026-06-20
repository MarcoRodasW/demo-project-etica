import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  pointerWithin,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
  type CollisionDetection,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { KanbanColumn } from "./KanbanColumn";
import { KanbanCard } from "./KanbanCard";
import { CandidateDetail } from "./CandidateDetail";
import { UploadCandidateModal } from "./UploadCandidateModal";
import { Button } from "@/components/ui/button";
import { Plus, Download } from "lucide-react";
import { toast } from "sonner";
import {
  exportCandidatesToExcel,
  type CandidateExportRow,
} from "@/utils/exportCandidatesExcel";

interface ApplicationWithCandidate {
  _id: string;
  _creationTime: number;
  status: "sin_analizar" | "potencial" | "destacado" | "descartado";
  aiScore?: number;
  aiNotes?: string;
  candidate: {
    _id: string;
    name: string;
    email: string;
    skills: string[];
    phone?: string;
    experience?: string;
    education?: string;
    resumeStorageId: string;
  };
}

interface KanbanBoardProps {
  jobId?: string;
}

const COLUMNS = [
  { id: "sin_analizar", title: "Sin Analizar" },
  { id: "potencial", title: "Potencial" },
  { id: "destacado", title: "Destacado" },
  { id: "descartado", title: "Descartado" },
];

export function KanbanBoard({ jobId }: KanbanBoardProps) {
  const allApplications = useQuery(api.applications.listAll);
  const filteredApplications = useQuery(
    api.applications.listByJob,
    jobId ? { jobId: jobId as Id<"jobs"> } : "skip"
  );
  const applications = jobId ? filteredApplications : allApplications;
  const updateStatus = useMutation(api.applications.updateStatus);
  const exportData = useQuery(api.candidates.exportAll);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<ApplicationWithCandidate | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const collisionDetectionStrategy: CollisionDetection = (args) => {
    // Primero detecta si el cursor está dentro de una columna (droppable)
    const pointerCollisions = pointerWithin(args);
    if (pointerCollisions.length > 0) {
      return pointerCollisions;
    }
    // Si no, usa closestCorners para reordenar dentro de la misma columna
    return closestCorners(args);
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Check if dropped over a column
    const column = COLUMNS.find((c) => c.id === overId);
    if (column) {
      const app = applications?.find((a) => a._id === activeId);
      if (app && app.status !== column.id) {
        await updateStatus({
          applicationId: activeId as Id<"applications">,
          status: column.id as any,
        });
      }
    }
  };

  const activeCard = applications?.find((a) => a._id === activeId);

  const handleExportExcel = () => {
    if (!exportData) {
      toast.error("Los datos aún se están cargando.");
      return;
    }
    if (exportData.length === 0) {
      toast.error("No hay candidatos para exportar.");
      return;
    }
    setIsExporting(true);
    try {
      exportCandidatesToExcel(exportData as CandidateExportRow[]);
      toast.success(`Se exportaron ${exportData.length} candidatos a Excel.`);
    } catch (err) {
      console.error("Error exportando candidatos:", err);
      toast.error("Ocurrió un error al exportar a Excel.");
    } finally {
      setIsExporting(false);
    }
  };

  const cardsByColumn = (status: string) => {
    return (applications || [])
      .filter((a) => a.status === status)
      .map((a) => ({
        id: a._id,
        name: a.candidate.name,
        email: a.candidate.email,
        skills: a.candidate.skills,
        aiScore: a.aiScore,
      }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Kanban de Candidatos</h2>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleExportExcel}
            disabled={isExporting || !exportData}
          >
            <Download className="w-4 h-4 mr-2" />
            {isExporting ? "Exportando..." : "Exportar Excel"}
          </Button>
          <Button onClick={() => setIsUploadOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Candidato
          </Button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetectionStrategy}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-4 gap-4 h-[calc(100vh-250px)]">
          {COLUMNS.map((column) => (
            <KanbanColumn
              key={column.id}
              id={column.id}
              title={column.title}
              count={cardsByColumn(column.id).length}
              cards={cardsByColumn(column.id)}
              onCardClick={(id) => {
                const app = applications?.find((a) => a._id === id);
                if (app) setSelectedCandidate(app as any);
              }}
            />
          ))}
        </div>

        <DragOverlay>
          {activeCard ? (
            <KanbanCard
              id={activeCard._id}
              name={activeCard.candidate.name}
              email={activeCard.candidate.email}
              skills={activeCard.candidate.skills}
              aiScore={activeCard.aiScore}
              onClick={() => {}}
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {selectedCandidate && (
        <CandidateDetail
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
        />
      )}

      <UploadCandidateModal
        jobId={jobId}
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
      />
    </div>
  );
}
