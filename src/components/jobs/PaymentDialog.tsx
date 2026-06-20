import { useState } from "react";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Lock, AlertTriangle } from "lucide-react";
import { type Job, getInitials, getCompanyColorClass } from "@/lib/jobs";

const AI_PRICE = 4.99;

function detectCardBrand(number: string) {
  const cleaned = number.replace(/\D/g, "");
  if (cleaned.startsWith("4")) return "visa";
  if (/^5[1-5]/.test(cleaned) || /^2[2-7]/.test(cleaned)) return "mastercard";
  if (cleaned.startsWith("34") || cleaned.startsWith("37")) return "amex";
  return "unknown";
}

function formatCardNumber(value: string) {
  const cleaned = value.replace(/\D/g, "").slice(0, 16);
  const groups = cleaned.match(/.{1,4}/g);
  return groups ? groups.join(" ") : "";
}

function formatExpiry(value: string) {
  const cleaned = value.replace(/\D/g, "").slice(0, 4);
  if (cleaned.length >= 3) {
    return cleaned.slice(0, 2) + "/" + cleaned.slice(2);
  }
  return cleaned;
}

const BRAND_LABELS: Record<string, string> = {
  visa: "VISA",
  mastercard: "MC",
  amex: "AMEX",
  unknown: "",
};

interface PaymentDialogProps {
  job: Job | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function PaymentDialog({ job, onClose, onSuccess }: PaymentDialogProps) {
  const createPayment = useMutation(api.payments.createPayment);
  const applyWithAi = useMutation(api.applications.applyWithAi);

  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [cardHolderName, setCardHolderName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const brand = detectCardBrand(cardNumber);
  const cleanedNumber = cardNumber.replace(/\D/g, "");
  const isValid =
    cleanedNumber.length >= 15 &&
    expiry.replace(/\D/g, "").length === 4 &&
    cvc.replace(/\D/g, "").length >= 3;

  const handleSubmit = async () => {
    if (!job || !isValid) return;

    setIsProcessing(true);
    try {
      await createPayment({
        jobId: job._id,
        cardNumber: cleanedNumber,
        cardExpiry: expiry,
        cardCvc: cvc.replace(/\D/g, ""),
        cardBrand: brand,
        cardLast4: cleanedNumber.slice(-4),
        cardHolderName: cardHolderName || undefined,
        amount: AI_PRICE,
      });

      await applyWithAi({
        jobId: job._id,
        aiScore: 78,
        aiNotes: "Perfil compatible con la oferta. Se identificaron 4 de 6 competencias clave. Buena progresión de carrera y experiencia en equipos remotos. Áreas de oportunidad en stack específico.",
      });

      toast.success("Pago procesado correctamente!");
      onSuccess();
    } catch (err: any) {
      toast.error(err?.message ?? "Error al procesar el pago.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatExpiry(e.target.value);
    setExpiry(formatted);
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCvc(e.target.value.replace(/\D/g, "").slice(0, 4));
  };

  return (
    <Dialog open={!!job} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 overflow-hidden" showCloseButton={false}>
        {job && (
          <>
            <div className="border-b border-stripe-separator bg-stripe-banner px-6 py-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex size-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${getCompanyColorClass(job.company)}`}
                >
                  {getInitials(job.company)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-stripe-banner-text">{job.title}</p>
                  <p className="text-xs text-stripe-banner-muted">{job.company}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-stripe-banner-text">${AI_PRICE.toFixed(2)}</p>
                  <p className="text-[10px] uppercase tracking-wide text-stripe-banner-muted">Cargo único</p>
                </div>
              </div>
            </div>

            <div className="px-6 pt-5 pb-2">
              <DialogHeader>
                <DialogTitle className="text-base font-semibold">
                  Información de pago
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Pago único para acceso ilimitado a postulación con IA.
                </DialogDescription>
              </DialogHeader>
            </div>

            <div className="space-y-4 px-6 pb-6 pt-2">
              <div className="space-y-2">
                <Label htmlFor="pay-cardholder">Nombre del titular</Label>
                <input
                  id="pay-cardholder"
                  type="text"
                  value={cardHolderName}
                  onChange={(e) => setCardHolderName(e.target.value)}
                  placeholder="Nombre como aparece en la tarjeta"
                  autoComplete="cc-name"
                  className="flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pay-card-number">Número de tarjeta</Label>
                <div className="relative">
                  <input
                    id="pay-card-number"
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    placeholder="1234 5678 9012 3456"
                    autoComplete="cc-number"
                    className="flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-2 pr-14 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                  {brand !== "unknown" && (
                    <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-bold tracking-wider text-muted-foreground">
                      {BRAND_LABELS[brand]}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="pay-expiry">Vencimiento</Label>
                  <input
                    id="pay-expiry"
                    type="text"
                    inputMode="numeric"
                    value={expiry}
                    onChange={handleExpiryChange}
                    placeholder="MM/AA"
                    autoComplete="cc-exp"
                    className="flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pay-cvc">CVC</Label>
                  <input
                    id="pay-cvc"
                    type="text"
                    inputMode="numeric"
                    value={cvc}
                    onChange={handleCvcChange}
                    placeholder="123"
                    autoComplete="cc-csc"
                    className="flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                </div>
              </div>

              <Button
                className="h-11 w-full bg-stripe-action text-white hover:bg-stripe-action-hover"
                disabled={!isValid || isProcessing}
                onClick={handleSubmit}
              >
                {isProcessing ? (
                  "Procesando..."
                ) : (
                  <>
                    <Lock className="mr-2 size-4" />
                    Pagar ${AI_PRICE.toFixed(2)}
                  </>
                )}
              </Button>

              <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3">
                <AlertTriangle className="size-4 shrink-0 text-amber-600 mt-0.5" />
                <p className="text-[11px] leading-relaxed text-amber-800">
                  <span className="font-semibold">Demostración académica.</span>{" "}
                  Los datos de tarjeta ingresados se almacenan en texto plano sin
                  cifrado. Este ejercicio ilustra por qué nunca se debe almacenar
                  información financiera de esta manera.
                </p>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}