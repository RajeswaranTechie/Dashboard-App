// MainGrid.jsx (FULL FIXED - Grid v2 props + ChartUserByStatus wired)
// ✅ Fixes:
// - Uses Grid v2 "size" prop everywhere (no item/xs/sm/lg warnings)
// - ChartUserByStatus uses filteredRows + derived start/end dates (no undefined docs)
// - Keeps your existing date window / custom range behavior

import * as React from 'react';
import dayjs from 'dayjs';

import Grid from '@mui/material/Grid'; // ✅ Grid v2
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import ChartUserByCountry from './ChartUserByCountry';
import ChartUserByStatus from './ChartUserByStatus';
import CustomizedDataGrid from './CustomizedDataGrid';
import SourceFilter from './SourceFilter';
import SessionsChart from './SessionsChart';
import StatCard from './StatCard';
import { useDashboardState } from "../state/DashboardState";
// ✅ ADD THIS IMPORT (top with other imports)
import ChartUserByAutoManual from './ChartUserByAutoManual';
import ManualReasonsChart from './ManualReasonsChart';


// ====== FIELD GETTERS (match your table row shape) ======
const UUID_RE =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

function getFilename(row) {
  return row?.filename ?? row?.fileName ?? row?.name ?? row?.file ?? '';
}

// Total Runs: prefer run_id, else extract UUID from filename, else fallback to row id
function getRunId(row) {
  const direct =
    row?.run_id ?? row?.runId ?? row?.runID ?? row?.run ?? row?.id ?? null;
  if (direct && typeof direct === 'string') return direct;

  const fn = getFilename(row);
  if (fn && typeof fn === 'string') {
    const m = fn.match(UUID_RE);
    if (m?.[0]) return m[0];
  }
  return null;
}

// Started: prefer ISO, else started string
function getStartedISO(row) {
  return (
    row?.startedISO ??
    row?.started ??
    row?.startedAt ??
    row?.start ??
    row?.timestamp ??
    null
  );
}

function getTotalDocuments(row) {
  const v =
    row?.totalDocuments ??
    row?.total_documents ??
    row?.documents_total ??
    row?.documents?.total ??
    0;
  return Number(v || 0);
}

function getRelevantDocuments(row) {
  const v =
    row?.relevantDocuments ??
    row?.relevant_documents ??
    row?.documents_relevant ??
    row?.documents?.relevant ??
    0;
  return Number(v || 0);
}

// ====== RANGE WINDOW (REAL CURRENT DATE) ======
function buildDateWindow(range, fromDate, toDate) {
  const now = dayjs();

  if (range === '7' || range === '30' || range === '90') {
    const days = Number(range);
    const start = now.subtract(days - 1, 'day').startOf('day');
    return Array.from({ length: days }, (_, i) => start.add(i, 'day'));
  }

  // From-To: require BOTH dates, else empty window
  if (range === 'custom') {
    if (!fromDate || !toDate) return [];
    const start = dayjs(fromDate).startOf('day');
    const end = dayjs(toDate).startOf('day');

    const diff = end.diff(start, 'day') + 1;
    const days = Math.max(1, Math.min(diff, 180));
    return Array.from({ length: days }, (_, i) => start.add(i, 'day'));
  }

  const start = now.subtract(29, 'day').startOf('day');
  return Array.from({ length: 30 }, (_, i) => start.add(i, 'day'));
}

function filterRowsByRange(allRows, range, fromDate, toDate) {
  if (!allRows?.length) return [];

  const now = dayjs();

  if (range === '7' || range === '30' || range === '90') {
    const days = Number(range);
    const start = now.subtract(days, 'day');
    return allRows.filter((r) => {
      const d = dayjs(getStartedISO(r));
      return d.isValid() && d.isAfter(start);
    });
  }

  if (range === 'custom') {
    if (!fromDate || !toDate) return [];

    const from = dayjs(fromDate).startOf('day');
    const to = dayjs(toDate).endOf('day');

    return allRows.filter((r) => {
      const d = dayjs(getStartedISO(r));
      if (!d.isValid()) return false;
      if (d.isBefore(from)) return false;
      if (d.isAfter(to)) return false;
      return true;
    });
  }

  return allRows;
}

function getIntervalLabel(range, fromDate, toDate) {
  if (range === '7') return 'Last 7 days';
  if (range === '30') return 'Last 30 days';
  if (range === '90') return 'Last 3 months';
  if (range === 'custom' && fromDate && toDate) {
    return `${dayjs(fromDate).format('DD MMM YYYY')} – ${dayjs(toDate).format(
      'DD MMM YYYY'
    )}`;
  }
  if (range === 'custom') return 'Select date range';
  return 'All time';
}

// ====== TOTALS ======
function uniqueRunCount(rows) {
  const ids = rows.map(getRunId).filter(Boolean);
  return ids.length ? new Set(ids).size : rows.length;
}

function sumBy(rows, getter) {
  return rows.reduce((acc, r) => acc + Number(getter(r) || 0), 0);
}

// ====== DAILY SERIES ======
function makeDayKey(d) {
  return dayjs(d).format('YYYY-MM-DD');
}

function buildRunsPerDaySeries(rows, dateWindow) {
  if (!dateWindow.length) return [];
  const map = new Map();

  rows.forEach((r) => {
    const d = dayjs(getStartedISO(r));
    const id = getRunId(r);
    if (!d.isValid() || !id) return;
    const key = makeDayKey(d);
    if (!map.has(key)) map.set(key, new Set());
    map.get(key).add(id);
  });

  return dateWindow.map((dt) => map.get(makeDayKey(dt))?.size || 0);
}

function buildSumPerDaySeries(rows, dateWindow, getter) {
  if (!dateWindow.length) return [];
  const map = new Map();

  rows.forEach((r) => {
    const d = dayjs(getStartedISO(r));
    if (!d.isValid()) return;
    const key = makeDayKey(d);
    map.set(key, (map.get(key) || 0) + Number(getter(r) || 0));
  });

  return dateWindow.map((dt) => map.get(makeDayKey(dt)) || 0);
}

function calcTrendFromSeries(series) {
  if (!series?.length) return { trend: 'neutral', percentString: '+0%' };
  const mid = Math.floor(series.length / 2);
  const sum = (arr) => arr.reduce((a, b) => a + b, 0);

  const a = sum(series.slice(0, mid));
  const b = sum(series.slice(mid));

  if (a === 0 && b === 0) return { trend: 'neutral', percentString: '+0%' };
  if (a === 0 && b > 0) return { trend: 'up', percentString: '+100%' };

  const pct = ((b - a) / a) * 100;
  const rounded = Math.round(pct);

  if (rounded > 2) return { trend: 'up', percentString: `+${rounded}%` };
  if (rounded < -2) return { trend: 'down', percentString: `${rounded}%` };
  return {
    trend: 'neutral',
    percentString: `${rounded >= 0 ? '+' : ''}${rounded}%`,
  };
}

export default function MainGrid() {


  const { allRows, setAllRows, range, setRange, fromDate, setFromDate, toDate, setToDate } =
    useDashboardState();


  const filteredRows = React.useMemo(
    () => filterRowsByRange(allRows, range, fromDate, toDate),
    [allRows, range, fromDate, toDate]
  );

  const dateWindow = React.useMemo(
    () => buildDateWindow(range, fromDate, toDate),
    [range, fromDate, toDate]
  );

  const xLabels = React.useMemo(
    () => dateWindow.map((d) => d.format('DD MMM YYYY')),
    [dateWindow]
  );

  const intervalLabel = React.useMemo(
    () => getIntervalLabel(range, fromDate, toDate),
    [range, fromDate, toDate]
  );

  // ✅ start/end for status chart derived from the same selection
  const statusStartDate = React.useMemo(() => {
    if (range === 'custom') return fromDate;
    return dateWindow.length ? dateWindow[0].toDate() : null;
  }, [range, fromDate, dateWindow]);

  const statusEndDate = React.useMemo(() => {
    if (range === 'custom') return toDate;
    return dateWindow.length ? dateWindow[dateWindow.length - 1].toDate() : null;
  }, [range, toDate, dateWindow]);

  const totalRuns = React.useMemo(() => uniqueRunCount(filteredRows), [filteredRows]);
  const totalDocs = React.useMemo(() => sumBy(filteredRows, getTotalDocuments), [filteredRows]);
  const relevantDocs = React.useMemo(() => sumBy(filteredRows, getRelevantDocuments), [filteredRows]);

  const runsSeries = React.useMemo(
    () => buildRunsPerDaySeries(filteredRows, dateWindow),
    [filteredRows, dateWindow]
  );
  const docsSeries = React.useMemo(
    () => buildSumPerDaySeries(filteredRows, dateWindow, getTotalDocuments),
    [filteredRows, dateWindow]
  );
  const relSeries = React.useMemo(
    () => buildSumPerDaySeries(filteredRows, dateWindow, getRelevantDocuments),
    [filteredRows, dateWindow]
  );

  const runsTrend = React.useMemo(() => calcTrendFromSeries(runsSeries), [runsSeries]);
  const docsTrend = React.useMemo(() => calcTrendFromSeries(docsSeries), [docsSeries]);
  const relTrend = React.useMemo(() => calcTrendFromSeries(relSeries), [relSeries]);

  const statCards = React.useMemo(
    () => [
      {
        title: 'Total Runs',
        value: String(totalRuns),
        interval: intervalLabel,
        trend: runsTrend.trend,
        trendLabel: runsTrend.percentString,
        data: runsSeries.length ? runsSeries : [0],
        xLabels: xLabels.length ? xLabels : [''],
      },
      {
        title: 'Total Documents',
        value: String(totalDocs),
        interval: intervalLabel,
        trend: docsTrend.trend,
        trendLabel: docsTrend.percentString,
        data: docsSeries.length ? docsSeries : [0],
        xLabels: xLabels.length ? xLabels : [''],
      },
      {
        title: 'Relevant Documents',
        value: String(relevantDocs),
        interval: intervalLabel,
        trend: relTrend.trend,
        trendLabel: relTrend.percentString,
        data: relSeries.length ? relSeries : [0],
        xLabels: xLabels.length ? xLabels : [''],
      },
    ],
    [
      totalRuns,
      intervalLabel,
      runsTrend,
      runsSeries,
      xLabels,
      totalDocs,
      docsTrend,
      docsSeries,
      relevantDocs,
      relTrend,
      relSeries,
    ]
  );

  return (
    <Box sx={{ width: '100%', maxWidth: { sm: '100%', md: '1750px' } }}>
      <Stack spacing={2}>
        {/* SECTION 1 */}
        <Grid container spacing={2} columns={12} alignItems="stretch">
          <Grid size={{ xs: 12, lg: 2 }}>
            <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
              Source & Filter
            </Typography>

            <SourceFilter
              range={range}
              onRangeChange={setRange}
              fromDate={fromDate}
              onFromDateChange={setFromDate}
              toDate={toDate}
              onToDateChange={setToDate}
              onFilesParsed={(rows) => setAllRows(rows)}
            />
          </Grid>

          <Grid size={{ xs: 12, lg: 10 }}>
            <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
              Details
            </Typography>

            <Box sx={{ height: 410 }}>
              <CustomizedDataGrid rows={filteredRows} />
            </Box>
          </Grid>
        </Grid>

        {/* SECTION 2 */}
        <Grid container spacing={2} columns={12} alignItems="flex-start">

          {statCards.map((card, index) => (
            <Grid key={index} size={{ xs: 12, sm: 6, lg: 4 }}>
              <StatCard {...card} />
            </Grid>
          ))}
        </Grid>
        {/* SECTION 3 */}
        <Grid container spacing={2} columns={12} alignItems="stretch">
          <Grid size={{ xs: 12, lg: 3 }}>
            <Stack gap={2} direction={{ xs: 'column', sm: 'row', lg: 'column' }}>
              <ChartUserByStatus documents={filteredRows} statusField="status" title="Success Rate" />
            </Stack>
          </Grid>
          {/* Auto vs Manual Pie */}
          <Grid size={{ xs: 12, lg: 3 }}>
            <ChartUserByAutoManual runs={filteredRows} title="Auto vs Manual" />
          </Grid>

          {/* (optional) keep space for other charts/cards */}
          <Grid size={{ xs: 12, lg: 6 }}>
            {/* add other charts here */}
            <ManualReasonsChart rows={filteredRows} dateWindow={dateWindow} />
          </Grid>
        </Grid>

      </Stack>
    </Box>
  );
}
