import React, { createContext, useContext, useMemo, useState } from "react";
import { Backdrop, Box, CircularProgress, Typography } from "@mui/material";

type BusyState = { open: boolean; message: string };

type BusyApi = {
  setBusy: (open: boolean, message?: string) => void;
  withBusy: <T>(message: string, fn: () => Promise<T>) => Promise<T>;
};

const BusyContext = createContext<BusyApi | null>(null);

export function BusyProvider({ children }: { children: React.ReactNode }) {
  const [busy, setBusyState] = useState<BusyState>({
    open: false,
    message: "Processing…",
  });

  const api = useMemo<BusyApi>(() => {
    return {
      setBusy(open, message) {
        setBusyState((prev) => ({
          open,
          message: message ?? prev.message ?? "Processing…",
        }));
      },
      async withBusy(message, fn) {
        setBusyState({ open: true, message });
        try {
          return await fn();
        } finally {
          setBusyState((prev) => ({ ...prev, open: false }));
        }
      },
    };
  }, []);

  return (
    <BusyContext.Provider value={api}>
      {children}

      <Backdrop open={busy.open} sx={{ zIndex: (t) => t.zIndex.modal + 1 }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            alignItems: "center",
            px: 3,
            py: 2,
            borderRadius: 2,
          }}
        >
          <CircularProgress />
          <Typography sx={{ textAlign: "center" }}>{busy.message}</Typography>
        </Box>
      </Backdrop>
    </BusyContext.Provider>
  );
}

export function useBusy() {
  const ctx = useContext(BusyContext);
  if (!ctx) throw new Error("useBusy must be used within BusyProvider");
  return ctx;
}
