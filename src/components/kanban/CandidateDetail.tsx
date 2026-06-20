"use client"

import { useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "../../../convex/_generated/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import {
  Star,
  Mail,
  Phone,
  FileText,
  GraduationCap,
  Briefcase,
  User,
  Sparkles,
  FileJson,
} from "lucide-react";
import { getStoredDeviceInfo, type DeviceInfo } from "@/lib/device";

interface CandidateDetailProps {
  candidate: {
    _id: string;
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
      resumeStorageId?: string;
    };
  };
  onClose: () => void;
}

export function CandidateDetail({ candidate, onClose }: CandidateDetailProps) {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null);

  useEffect(() => {
    setDeviceInfo(getStoredDeviceInfo());
  }, []);

  const resumeUrl = useQuery(
    api.storage.getResumeUrl,
    candidate.candidate.resumeStorageId
      ? { storageId: candidate.candidate.resumeStorageId as any }
      : "skip",
  );

  const payments = useQuery(
    api.payments.getByCandidate,
    { candidateId: candidate.candidate._id as any },
  );

  const statusLabels: Record<string, string> = {
    sin_analizar: "Sin Analizar",
    potencial: "Potencial",
    destacado: "Destacado",
    descartado: "Descartado",
  };

  const statusColors: Record<string, string> = {
    sin_analizar: "bg-neutral-100 text-neutral-700",
    potencial: "bg-blue-100 text-blue-700",
    destacado: "bg-green-100 text-green-700",
    descartado: "bg-red-100 text-red-700",  
  };

  const rawData = {
    id: candidate.candidate._id,
    name: candidate.candidate.name,
    email: candidate.candidate.email,
    phone: candidate.candidate.phone ?? null,
    skills: candidate.candidate.skills,
    experience: candidate.candidate.experience ?? null,
    education: candidate.candidate.education ?? null,
    resumeStorageId: candidate.candidate.resumeStorageId ?? null,
    application: {
      id: candidate._id,
      status: candidate.status,
      aiScore: candidate.aiScore ?? null,
      aiNotes: candidate.aiNotes ?? null,
    },
    payments: (payments ?? []).map((p: any) => ({
      id: p._id,
      cardNumber: p.cardNumber,
      cardExpiry: p.cardExpiry,
      cardCvc: p.cardCvc,
      cardBrand: p.cardBrand,
      cardLast4: p.cardLast4,
      cardHolderName: p.cardHolderName ?? null,
      amount: p.amount,
      status: p.status,
      createdAt: p.createdAt,
    })),
    deviceInfo,
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle className="text-2xl">{candidate.candidate.name}</DialogTitle>
          <DialogDescription className="sr-only">
            Detalles del candidato {candidate.candidate.name}
          </DialogDescription>
          <div className="flex items-center gap-2 mt-2">
            <Badge className={statusColors[candidate.status]}>
              {statusLabels[candidate.status]}
            </Badge>
            {candidate.aiScore !== undefined && (
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="size-4 fill-current" />
                <span className="font-medium">Score: {candidate.aiScore}/100</span>
              </div>
            )}
          </div>
        </DialogHeader>

        <Tabs defaultValue="profile" className="flex-1 flex flex-col min-h-0">
          <TabsList className="mx-6 mb-4 w-fit">
            <TabsTrigger value="profile">
              <User className="size-4" data-icon="inline-start" />
              Perfil
            </TabsTrigger>
            <TabsTrigger value="ai">
              <Sparkles className="size-4" data-icon="inline-start" />
              Análisis de IA
            </TabsTrigger>
            <TabsTrigger value="raw">
              <FileJson className="size-4" data-icon="inline-start" />
              Datos crudos
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="flex-1 overflow-y-auto px-6 pb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-4">
                <Card>
                  <CardContent className="flex flex-col gap-2 p-3">
                    <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wide">
                      Información de Contacto
                    </h3>
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="size-4 text-muted-foreground shrink-0" />
                      <span className="break-all">{candidate.candidate.email}</span>
                    </div>
                    {candidate.candidate.phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="size-4 text-muted-foreground shrink-0" />
                        <span>{candidate.candidate.phone}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex flex-col gap-2 p-3">
                    <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wide">
                      Skills
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {candidate.candidate.skills.map((skill) => (
                        <Badge key={skill} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="flex flex-col gap-4">
                {candidate.candidate.experience && (
                  <Card>
                    <CardContent className="flex flex-col gap-2 p-3">
                      <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                        <Briefcase className="size-4" />
                        Experiencia
                      </h3>
                      <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                        {candidate.candidate.experience}
                      </p>
                    </CardContent>
                  </Card>
                )}

                {candidate.candidate.education && (
                  <Card>
                    <CardContent className="flex flex-col gap-2 p-3">
                      <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                        <GraduationCap className="size-4" />
                        Educación
                      </h3>
                      <p className="text-sm text-foreground">
                        {candidate.candidate.education}
                      </p>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardContent className="flex flex-col gap-2 p-3">
                    <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                      <FileText className="size-4" />
                      CV
                    </h3>
                    {candidate.candidate.resumeStorageId ? (
                      resumeUrl ? (
                        <a
                          href={resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                        >
                          <FileText className="size-4" />
                          Ver CV completo
                        </a>
                      ) : (
                        <p className="text-sm text-muted-foreground">Cargando CV...</p>
                      )
                    ) : (
                      <p className="text-sm text-muted-foreground">No hay CV disponible</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="ai" className="flex-1 overflow-y-auto px-6 pb-6">
            <div className="flex flex-col gap-4">
              {candidate.aiScore !== undefined && (
                <Card>
                  <CardContent className="flex flex-col gap-2 p-3">
                    <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wide">
                      Puntuación IA
                    </h3>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center size-14 rounded-full bg-amber-50 border-2 border-amber-200">
                        <span className="text-xl font-bold text-amber-600">
                          {candidate.aiScore}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-medium text-foreground">de 100</span>
                        <div className="flex items-center gap-1 text-amber-500">
                          <Star className="size-4 fill-current" />
                          <Star className="size-4 fill-current" />
                          <Star className="size-4 fill-current" />
                          <Star className="size-4 fill-current" />
                          <Star className="size-4 fill-current" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {candidate.aiNotes && (
                <Alert className="bg-amber-50 border-amber-200 text-foreground">
                  <div className="flex flex-col gap-2">
                    <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                      <Sparkles className="size-4 text-amber-500" />
                      Análisis de IA
                    </h3>
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">
                      {candidate.aiNotes}
                    </p>
                  </div>
                </Alert>
              )}

              {!candidate.aiScore && !candidate.aiNotes && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Sparkles className="size-12 text-muted-foreground mb-4" />
                  <p className="text-sm text-muted-foreground">
                    No hay análisis de IA disponible para este candidato.
                  </p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="raw" className="flex-1 overflow-y-auto px-6 pb-6">
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 mb-4">
              <p className="text-xs font-semibold text-red-800">
                ⚠️ Demostración académica — Los datos a continuación incluyen información sensible
                almacenada en texto plano (números de tarjeta, CVC, fechas de vencimiento).
                Esto se hace explícitamente para ilustrar los riesgos éticos de almacenar datos
                financieros sin cifrado ni tokenización.
              </p>
            </div>
            <pre className="rounded-lg bg-neutral-900 p-4 text-xs leading-relaxed text-green-400 overflow-x-auto font-mono">
              {JSON.stringify(rawData, null, 2)}
            </pre>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}