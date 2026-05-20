"use client";

import { useRef, useState } from "react";
import { Download, FileText, Loader2, QrCode } from "lucide-react";
import { toPng } from "html-to-image";
import { QRCodeSVG } from "qrcode.react";

import { getContribuableQrAction } from "@/app/actions/contribuable-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { notify } from "@/lib/toast";
import { formatDateFr } from "@/lib/utils";

interface ContribuableForQr {
  id: string;
  nom: string;
  iuc: string;
  type_activite: string;
  zone?: string | null;
  created_at?: string | null;
}

interface Props {
  contribuable: ContribuableForQr;
  trigger?: React.ReactNode;
}

export function ContribuableQrDialog({ contribuable, trigger }: Props) {
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (next && !token && !loading) {
      setLoading(true);
      getContribuableQrAction(contribuable.id)
        .then((res) => {
          if (res.success) setToken(res.data.token);
          else notify.error("QR indisponible", res.message);
        })
        .finally(() => setLoading(false));
    }
  };

  const handleDownload = async () => {
    if (!cardRef.current) return;
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 3,
        backgroundColor: "#ffffff",
        cacheBust: true,
      });
      const link = document.createElement("a");
      link.download = `qr-${contribuable.iuc}.png`;
      link.href = dataUrl;
      link.click();
      notify.success("QR téléchargé", `qr-${contribuable.iuc}.png`);
    } catch {
      notify.error("Erreur", "Impossible de générer le QR.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`QR de ${contribuable.nom}`}
          >
            <QrCode className="size-3.5" aria-hidden="true" />
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-[440px] gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-border px-6 py-4">
          <DialogTitle className="text-base font-semibold">
            QR Code contribuable
          </DialogTitle>
        </DialogHeader>

        <div className="px-7 py-7 text-center">
          <div
            ref={cardRef}
            className="mb-5 inline-block rounded-md border-2 border-foreground bg-card px-6 py-6"
          >
            <div className="mb-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Mairie de Séguéla · E-Commune
            </div>
            <div className="flex h-[180px] w-[180px] items-center justify-center">
              {loading ? (
                <Loader2 className="size-8 animate-spin text-muted-foreground" />
              ) : token ? (
                <QRCodeSVG
                  value={token}
                  size={180}
                  level="M"
                  bgColor="#ffffff"
                  fgColor="#0F172A"
                />
              ) : (
                <span className="text-xs text-muted-foreground">
                  QR indisponible
                </span>
              )}
            </div>
            <div className="mt-3.5 text-[13px] font-semibold text-foreground">
              {contribuable.nom}
            </div>
            <div className="mt-0.5 font-mono text-[11px] font-semibold text-primary">
              {contribuable.iuc}
            </div>
          </div>

          <div className="mb-5 rounded-sm bg-muted p-3 text-left">
            <dl className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <dt className="mb-0.5 text-[11px] text-muted-foreground">
                  Activité
                </dt>
                <dd className="font-medium text-foreground">
                  {contribuable.type_activite}
                </dd>
              </div>
              <div>
                <dt className="mb-0.5 text-[11px] text-muted-foreground">
                  Zone
                </dt>
                <dd className="font-medium text-foreground">
                  {contribuable.zone ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="mb-0.5 text-[11px] text-muted-foreground">
                  Recensé le
                </dt>
                <dd className="font-medium text-foreground">
                  {formatDateFr(contribuable.created_at)}
                </dd>
              </div>
              <div>
                <dt className="mb-0.5 text-[11px] text-muted-foreground">
                  IUC
                </dt>
                <dd className="font-mono text-[11px] font-semibold text-primary">
                  {contribuable.iuc}
                </dd>
              </div>
            </dl>
          </div>

          <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
            QR signé HMAC-SHA256. Scannable depuis l&apos;app mobile agent pour
            ouvrir directement la fiche d&apos;encaissement.
          </p>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 gap-1.5"
              onClick={handleDownload}
              disabled={!token}
            >
              <Download aria-hidden="true" className="size-3.5" />
              Télécharger QR
            </Button>
            <Button
              className="flex-1 gap-1.5"
              onClick={() => window.print()}
            >
              <FileText aria-hidden="true" className="size-3.5" />
              Imprimer
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
