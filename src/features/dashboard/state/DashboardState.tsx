import * as React from "react";

type DashboardStateValue = {
  allRows: any[];
  setAllRows: React.Dispatch<React.SetStateAction<any[]>>;

  range: string;
  setRange: React.Dispatch<React.SetStateAction<string>>;

  fromDate: any; // dayjs or Date (your app uses dayjs in MainGrid)
  setFromDate: React.Dispatch<React.SetStateAction<any>>;

  toDate: any; // dayjs or Date
  setToDate: React.Dispatch<React.SetStateAction<any>>;
};

const DashboardStateContext = React.createContext<DashboardStateValue | null>(null);

export function DashboardStateProvider({ children }: { children: React.ReactNode }) {
  const [allRows, setAllRows] = React.useState<any[]>([]);
  const [range, setRange] = React.useState<string>("30");
  const [fromDate, setFromDate] = React.useState<any>(null);
  const [toDate, setToDate] = React.useState<any>(null);

  const value = React.useMemo(
    () => ({
      allRows,
      setAllRows,
      range,
      setRange,
      fromDate,
      setFromDate,
      toDate,
      setToDate,
    }),
    [allRows, range, fromDate, toDate]
  );

  return <DashboardStateContext.Provider value={value}>{children}</DashboardStateContext.Provider>;
}

export function useDashboardState() {
  const ctx = React.useContext(DashboardStateContext);
  if (!ctx) throw new Error("useDashboardState must be used within DashboardStateProvider");
  return ctx;
}
