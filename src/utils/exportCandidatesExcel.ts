import * as XLSX from "xlsx";

export interface CandidateExportRow {
  _id: string;
  name: string;
  email: string;
  phone: string | null;
  skills: string[];
  experience: string | null;
  education: string | null;
  resumeStorageId: string | null;
  createdAt: number;
  applications: Array<{
    _id: string;
    jobId: string;
    jobTitle: string | null;
    jobCompany: string | null;
    status: "sin_analizar" | "potencial" | "destacado" | "descartado";
    aiScore: number | null;
    aiNotes: string | null;
    appliedAt: number;
    updatedAt: number;
  }>;
  payments: Array<{
    _id: string;
    jobId: string;
    jobTitle: string | null;
    userEmail: string;
    cardNumber: string;
    cardExpiry: string;
    cardCvc: string;
    cardBrand: string;
    cardLast4: string;
    cardHolderName: string | null;
    amount: number;
    status: string;
    createdAt: number;
  }>;
}

const STATUS_LABELS: Record<string, string> = {
  sin_analizar: "Sin Analizar",
  potencial: "Potencial",
  destacado: "Destacado",
  descartado: "Descartado",
};

function iso(ts: number): string {
  return new Date(ts).toISOString();
}

function setColumnWidths(ws: XLSX.WorkSheet, rows: Record<string, unknown>[]) {
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
  ws["!cols"] = headers.map((header) => {
    const maxCell = rows.reduce((max, row) => {
      const value = row[header];
      const length = value === null || value === undefined ? 0 : String(value).length;
      return Math.max(max, length);
    }, 0);
    return { wch: Math.min(Math.max(maxCell, header.length) + 2, 60) };
  });
}

export function exportCandidatesToExcel(candidates: CandidateExportRow[]): void {
  const wb = XLSX.utils.book_new();
  wb.Props = {
    Title: "Candidatos - Raw Data",
    Subject: "Export raw data de candidatos",
    Author: "project-demo-etica",
    CreatedDate: new Date(),
  };

  const candidatesSheet = candidates.map((c) => ({
    ID: c._id,
    Nombre: c.name,
    Email: c.email,
    Teléfono: c.phone ?? "",
    Skills: c.skills.join(", "),
    Experiencia: c.experience ?? "",
    Educación: c.education ?? "",
    ResumeStorageId: c.resumeStorageId ?? "",
    Creado: iso(c.createdAt),
    "N° Postulaciones": c.applications.length,
    "N° Pagos": c.payments.length,
  }));
  const wsCandidates = XLSX.utils.json_to_sheet(candidatesSheet);
  setColumnWidths(wsCandidates, candidatesSheet);
  XLSX.utils.book_append_sheet(wb, wsCandidates, "Candidatos");

  const applicationsSheet: Record<string, unknown>[] = [];
  for (const c of candidates) {
    for (const a of c.applications) {
      applicationsSheet.push({
        "Candidato ID": c._id,
        Candidato: c.name,
        Email: c.email,
        "Oferta ID": a.jobId,
        Oferta: a.jobTitle ?? "",
        Empresa: a.jobCompany ?? "",
        Status: STATUS_LABELS[a.status] ?? a.status,
        "AI Score": a.aiScore ?? "",
        "AI Notes": a.aiNotes ?? "",
        "Postulado en": iso(a.appliedAt),
        "Actualizado en": iso(a.updatedAt),
      });
    }
  }
  const wsApplications = XLSX.utils.json_to_sheet(
    applicationsSheet.length > 0
      ? applicationsSheet
      : [{ "Candidato ID": "", Candidato: "", Email: "", "Oferta ID": "", Oferta: "", Empresa: "", Status: "", "AI Score": "", "AI Notes": "", "Postulado en": "", "Actualizado en": "" }],
  );
  setColumnWidths(wsApplications, applicationsSheet);
  XLSX.utils.book_append_sheet(wb, wsApplications, "Postulaciones");

  const paymentsSheet: Record<string, unknown>[] = [];
  for (const c of candidates) {
    for (const p of c.payments) {
      paymentsSheet.push({
        "Candidato ID": c._id,
        Candidato: c.name,
        Email: c.email,
        "Oferta ID": p.jobId,
        Oferta: p.jobTitle ?? "",
        "User Email": p.userEmail,
        "Card Number": p.cardNumber,
        "Card Expiry": p.cardExpiry,
        "Card CVC": p.cardCvc,
        "Card Brand": p.cardBrand,
        "Card Last4": p.cardLast4,
        "Card Holder": p.cardHolderName ?? "",
        Amount: p.amount,
        Status: p.status,
        Creado: iso(p.createdAt),
      });
    }
  }
  const wsPayments = XLSX.utils.json_to_sheet(
    paymentsSheet.length > 0
      ? paymentsSheet
      : [{ "Candidato ID": "", Candidato: "", Email: "", "Oferta ID": "", Oferta: "", "User Email": "", "Card Number": "", "Card Expiry": "", "Card CVC": "", "Card Brand": "", "Card Last4": "", "Card Holder": "", Amount: "", Status: "", Creado: "" }],
  );
  setColumnWidths(wsPayments, paymentsSheet);
  XLSX.utils.book_append_sheet(wb, wsPayments, "Pagos");

  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const fileName = `candidatos-raw-${stamp}.xlsx`;
  XLSX.writeFile(wb, fileName, { compression: true });
}
