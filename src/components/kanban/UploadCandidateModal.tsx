import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload } from "lucide-react";

interface UploadCandidateModalProps {
  jobId?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function UploadCandidateModal({ jobId, isOpen, onClose }: UploadCandidateModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [skills, setSkills] = useState("");
  const [experience, setExperience] = useState("");
  const [education, setEducation] = useState("");
  const [selectedJobId, setSelectedJobId] = useState(jobId || "");
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const jobs = useQuery(api.jobs.list);
  const generateUploadUrl = useMutation(api.storage.generateUploadUrl);
  const createCandidate = useMutation(api.candidates.create);
  const createApplication = useMutation(api.applications.create);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !name || !email) return;

    setIsUploading(true);
    try {
      // 1. Upload file to Convex Storage
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const storageId = result.headers.get("x-convex-storage-id") || await result.text();

      // 2. Create candidate
      const skillsArray = skills.split(",").map((s) => s.trim()).filter(Boolean);
      const candidateId = await createCandidate({
        name,
        email,
        phone: phone || undefined,
        skills: skillsArray,
        experience: experience || undefined,
        education: education || undefined,
        resumeStorageId: storageId as any,
      });

      // 3. Create application
      await createApplication({
        jobId: (selectedJobId || jobId) as Id<"jobs">,
        candidateId,
      });

      // Reset form
      setName("");
      setEmail("");
      setPhone("");
      setSkills("");
      setExperience("");
      setEducation("");
      setFile(null);
      onClose();
    } catch (error) {
      console.error("Error uploading candidate:", error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Nuevo Candidato</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre completo *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {!jobId && (
            <div className="space-y-2">
              <Label htmlFor="job">Oferta de trabajo *</Label>
              <Select
                value={selectedJobId}
                onValueChange={setSelectedJobId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona una oferta">
                    {(value: string) => {
                      const job = jobs?.find((j) => j._id === value);
                      return job ? `${job.title} - ${job.company}` : "Selecciona una oferta";
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">
                    Seleccionar más tarde
                  </SelectItem>
                  {jobs?.map((job) => (
                    <SelectItem key={job._id} value={job._id}>
                      {job.title} - {job.company}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="phone">Teléfono</Label>
            <Input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="skills">Skills (separados por coma)</Label>
            <Input
              id="skills"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="React, TypeScript, Node.js"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="experience">Experiencia</Label>
            <Textarea
              id="experience"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="Resumen de experiencia laboral"
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="education">Educación</Label>
            <Input
              id="education"
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder="Universidad, carrera, etc."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="resume">CV (PDF) *</Label>
            <div className="flex items-center gap-2">
              <Input
                id="resume"
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="file:mr-4 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/90"
                required
              />
            </div>
            {file && (
              <p className="text-xs text-neutral-500">
                Archivo seleccionado: {file.name}
              </p>
            )}
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isUploading || (!jobId && !selectedJobId)}>
              {isUploading ? (
                "Subiendo..."
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Subir Candidato
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
