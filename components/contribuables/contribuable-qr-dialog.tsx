"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { QRCodeSVG, QRCodeCanvas } from "qrcode.react";
import { DownloadIcon, PrinterIcon, RefreshCwIcon } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { notify } from "@/lib/toast";
import { getContribuableQrAction } from "@/app/actions/contribuable-actions";

type QrData = {
  token: string;
  iuc: string;
  contribuableNom: string;
};

interface ContribuableQrDialogProps {
  contribuableId: string;
  nom: string;
  trigger?: ReactNode;
  /** Mode contrôlé (utilisé après création depuis le form dialog). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ContribuableQrDialog({
  contribuableId,
  nom,
  trigger,
  open: controlledOpen,
  onOpenChange,
}: ContribuableQrDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  function setOpen(next: boolean) {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  }

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<QrData | null>(null);
  const canvasWrapperRef = useRef<HTMLDivElement>(null);

  async function fetchQr() {
    setLoading(true);
    setError(null);
    const res = await getContribuableQrAction(contribuableId);
    if (res.success) {
      setData({
        token: res.data.token,
        iuc: res.data.iuc,
        contribuableNom: res.data.contribuable.nom,
      });
    } else {
      setError(res.message);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (open && !data && !loading) {
      void fetchQr();
    }
    if (!open) {
      // reset après fermeture
      setData(null);
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function handlePrint() {
    if (typeof window !== "undefined") window.print();
  }

  function handleDownload() {
    const wrapper = canvasWrapperRef.current;
    if (!wrapper || !data) return;
    const canvas = wrapper.querySelector("canvas");
    if (!canvas) {
      notify.error("Impossible de générer l'image PNG.");
      return;
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        notify.error("Impossible de générer l'image PNG.");
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `qr-${data.iuc}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      notify.success("QR code téléchargé.");
    }, "image/png");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>QR Code — {data?.contribuableNom ?? nom}</DialogTitle>
          <DialogDescription>
            Code unique permettant aux agents de retrouver le contribuable lors d&apos;un encaissement.
          </DialogDescription>
        </DialogHeader>

        {loading && (
          <div className="flex flex-col items-center justify-center gap-3 py-12">
            <Spinner />
            <p className="text-sm text-muted-foreground">Génération du QR…</p>
          </div>
        )}

        {error && !loading && (
          <div className="flex flex-col items-center justify-center gap-3 py-8">
            <p className="text-sm text-destructive text-center">{error}</p>
            <Button variant="outline" size="sm" onClick={() => void fetchQr()} className="gap-1.5">
              <RefreshCwIcon className="size-3.5" />
              Réessayer
            </Button>
          </div>
        )}

        {data && !loading && !error && (
          <div className="print-area flex flex-col items-center gap-4 py-2">
            <div className="rounded-md border border-border bg-background p-4">
              <QRCodeSVG value={data.token} size={240} level="H" />
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="font-mono text-2xl font-semibold tracking-wider">
                {data.iuc}
              </span>
              <span className="text-sm text-muted-foreground">{data.contribuableNom}</span>
            </div>
            <p className="text-xs text-muted-foreground text-center max-w-xs">
              À conserver précieusement par le contribuable.
            </p>
            <div ref={canvasWrapperRef} className="hidden">
              <QRCodeCanvas value={data.token} size={512} level="H" marginSize={4} />
            </div>
          </div>
        )}

        {data && !loading && !error && (
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handlePrint} className="gap-1.5">
              <PrinterIcon className="size-4" />
              Imprimer
            </Button>
            <Button type="button" onClick={handleDownload} className="gap-1.5">
              <DownloadIcon className="size-4" />
              Télécharger PNG
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
