// SourceFilter.jsx (FULL UPDATED)
// ✅ keeps json.status EXACTLY as in the file (no lowercasing, no mapping)
// ✅ stores started for display + startedISO for filtering
// ✅ stores auto/manual + manual_reasons (for future use)
// ✅ keeps full json.documents object too (future charts)
// ✅ removes success Yes/No (status pill handles it)

import * as React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Divider from '@mui/material/Divider';
import Collapse from '@mui/material/Collapse';

import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import { useBusy } from '../../../shared/ui/busy/BusyContext';

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result ?? ''));
    r.onerror = () => reject(r.error);
    r.readAsText(file);
  });
}

function toStartedDate(json) {
  const iso = json?.started ?? null;
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

export default function SourceFilter({
  sx,
  range,
  onRangeChange,
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
  onFilesParsed,
}) {
  const isCustom = range === 'custom';
  const inputRef = React.useRef(null);
  const { withBusy } = useBusy();

  const handleChooseSource = () => inputRef.current?.click();

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    // allow selecting same files again (do it early so the UI doesn't feel stuck)
    e.target.value = '';

    await withBusy(
      `Processing ${files.length} JSON file${files.length === 1 ? '' : 's'}…`,
      async () => {
        const rows = [];

        for (let i = 0; i < files.length; i += 1) {
          const file = files[i];

          try {
            const text = await readFileAsText(file);
            const json = JSON.parse(text);

            const startedDate = toStartedDate(json);
            if (!startedDate) continue;

            const docs = json?.documents ?? {};
            const manualReasons = docs?.manual_reasons ?? {};

            rows.push({
              id: `${file.name}-${i}`,
              filename: file.name,

              // ✅ keep EXACT json value (case preserved)
              status: json?.status ?? '',

              started: startedDate.toLocaleString(),
              startedISO: startedDate.toISOString(),

              // table-friendly flattened totals
              totalDocuments: Number(docs?.total ?? 0),
              relevantDocuments: Number(docs?.relevant ?? 0),

              // ✅ needed for Auto vs Manual chart
              autoOk: Number(docs?.auto_ok ?? 0),
              manual: Number(docs?.manual ?? 0),

              // ✅ store manual reasons for future use
              manualReasons: {
                compliance: Number(manualReasons?.compliance ?? 0),
                masterdata: Number(manualReasons?.masterdata ?? 0),
                processing: Number(manualReasons?.processing ?? 0),
                unknown: Number(manualReasons?.unknown ?? 0),
              },

              // ✅ keep full documents object too (future charts)
              documents: docs,
            });
          } catch (err) {
            console.error(`Failed parsing ${file.name}:`, err);
          }
        }

        onFilesParsed?.(rows);
      }
    );
  };

  return (
    <Card sx={{ height: 'auto', ...sx }}>
      <CardContent>
        <Stack spacing={2}>
          <input
            ref={inputRef}
            type="file"
            accept="application/json,.json"
            multiple
            style={{ display: 'none' }}
            onChange={handleFiles}
          />

          <Button variant="outlined" fullWidth onClick={handleChooseSource}>
            Choose source
          </Button>

          <Divider />

          <Typography variant="subtitle2">Range:</Typography>

          <RadioGroup value={range} onChange={(e) => onRangeChange?.(e.target.value)}>
            <FormControlLabel value="7" control={<Radio size="small" />} label="Last 7 days" />
            <FormControlLabel value="30" control={<Radio size="small" />} label="Last 30 days" />
            <FormControlLabel value="90" control={<Radio size="small" />} label="Last 3 months" />
            <FormControlLabel value="custom" control={<Radio size="small" />} label="From - To" />
          </RadioGroup>

          <Collapse in={isCustom} timeout={180} unmountOnExit>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Stack spacing={1}>
                <DatePicker
                  label="From"
                  value={fromDate}
                  onChange={(v) => onFromDateChange?.(v)}
                  slotProps={{
                    textField: {
                      size: 'small',
                      fullWidth: true,
                      sx: {
                        '& .MuiInputBase-root': { height: 34 },
                        '& .MuiInputBase-input': { py: 0.5, fontSize: 13 },
                        '& .MuiInputLabel-root': { fontSize: 13 },
                      },
                    },
                    openPickerButton: {
                      sx: {
                        border: 'none',
                        p: 0.5,
                      },
                    },
                  }}
                />

                <DatePicker
                  label="To"
                  value={toDate}
                  onChange={(v) => onToDateChange?.(v)}
                  slotProps={{
                    textField: {
                      size: 'small',
                      fullWidth: true,
                      sx: {
                        '& .MuiInputBase-root': { height: 34 },
                        '& .MuiInputBase-input': { py: 0.5, fontSize: 13 },
                        '& .MuiInputLabel-root': { fontSize: 13 },
                      },
                    },
                    openPickerButton: {
                      sx: {
                        border: 'none',
                        p: 0.5,
                      },
                    },
                  }}
                />
              </Stack>
            </LocalizationProvider>
          </Collapse>
        </Stack>
      </CardContent>
    </Card>
  );
}
