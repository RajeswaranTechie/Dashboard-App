// ChartUserByStatus.jsx (FULL UPDATED)
// ✅ Updates:
// 1) Title default: "Success Rate"
// 2) Percentages shown with 2 decimals (e.g., 0.04%)
// 3) No "0" shown when there is no data (shows "No data to display")
// 4) Progress bars still use numeric percent values (0–100)

import * as React from 'react';
import PropTypes from 'prop-types';
import { PieChart } from '@mui/x-charts/PieChart';
import { useDrawingArea } from '@mui/x-charts/hooks';
import { styled, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';

const colors = [
    'hsl(140, 60%, 45%)', // success
    'hsl(40, 90%, 55%)',  // warning
    'hsl(0, 70%, 55%)',   // failure
    'hsl(220, 20%, 55%)', // others
    'hsl(220, 20%, 35%)',
    'hsl(220, 20%, 25%)',
];

function formatK(n) {
    if (n >= 1000) return `${(n / 1000).toFixed(1).replace('.0', '')}K`;
    return String(n);
}

function toTime(v) {
    if (v == null) return null;
    const d = v instanceof Date ? v : new Date(v);
    const t = d.getTime();
    return Number.isFinite(t) ? t : null;
}

function normalizeStatus(v) {
    if (!v) return 'unknown';
    const s = String(v).toLowerCase().trim();
    if (['success', 'ok', 'passed'].includes(s)) return 'success';
    if (['warning', 'warn'].includes(s)) return 'warning';
    if (['failure', 'failed', 'error'].includes(s)) return 'failure';
    return s;
}

// ✅ Robust: tries your passed dateField first, then common alternatives
function getDocTime(doc, dateField) {
    const candidates = [
        dateField,
        'startedISO',
        'startedAt',
        'started',
        'start',
        'timestamp',
        'createdAt',
        'created_at',
        'date',
    ].filter(Boolean);

    for (const key of candidates) {
        const t = toTime(doc?.[key]);
        if (t != null) return t;
    }
    return null;
}

const StyledText = styled('text')(({ theme }) => ({
    textAnchor: 'middle',
    dominantBaseline: 'central',
    fill: theme?.palette?.text?.secondary ?? '#666',
    fontFamily: theme?.typography?.fontFamily ?? 'Roboto, Helvetica, Arial, sans-serif',
}));

function PieCenterLabel({ primaryText, secondaryText }) {
    const theme = useTheme();
    const { width, height, left, top } = useDrawingArea();
    const cx = left + width / 2;
    const cy = top + height / 2;

    return (
        <>
            <StyledText
                x={cx}
                y={cy - 10}
                style={{
                    fontSize: theme.typography.h5.fontSize,
                    fontWeight: theme.typography.h5.fontWeight,
                }}
            >
                {primaryText}
            </StyledText>

            <StyledText
                x={cx}
                y={cy + 14}
                style={{
                    fontSize: theme.typography.body2.fontSize,
                    fontWeight: theme.typography.body2.fontWeight,
                }}
            >
                {secondaryText}
            </StyledText>
        </>
    );
}

PieCenterLabel.propTypes = {
    primaryText: PropTypes.string.isRequired,
    secondaryText: PropTypes.string.isRequired,
};

export default function ChartUserByStatus({
    documents,
    startDate,
    endDate,
    dateField,
    statusField,
    title,
}) {
    const startT = React.useMemo(() => toTime(startDate), [startDate]);
    const endT = React.useMemo(() => toTime(endDate), [endDate]);

    const { pieData, rows, total } = React.useMemo(() => {
        const counts = new Map();
        let totalCount = 0;

        // ✅ apply date filter ONLY if BOTH start & end exist
        const shouldFilterByDate = startT != null && endT != null;

        for (const doc of documents || []) {
            if (shouldFilterByDate) {
                const t = getDocTime(doc, dateField);
                if (t == null) continue;
                if (t < startT || t > endT) continue;
            }

            const status = normalizeStatus(doc?.[statusField]);
            counts.set(status, (counts.get(status) || 0) + 1);
            totalCount += 1;
        }

        const entries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);

        const pie = entries.map(([label, value]) => ({ label, value }));

        const list = entries.map(([name, count], i) => {
            const rawPct = totalCount ? (count / totalCount) * 100 : 0;
            const pct2 = Math.round(rawPct * 100) / 100; // ✅ numeric 2 decimals
            return {
                name,
                count,
                pct: pct2,                       // ✅ numeric for progress bar
                pctLabel: `${pct2.toFixed(2)}%`,  // ✅ 2-decimal string for UI
                color: colors[i % colors.length],
            };
        });

        return { pieData: pie, rows: list, total: totalCount };
    }, [documents, startT, endT, dateField, statusField]);

    return (
        <Card variant="outlined" sx={{ flexGrow: 1 }}>
            <CardContent>
                <Typography component="h2" variant="subtitle2" gutterBottom>
                    {title}
                </Typography>



                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    {total > 0 ? (
                        <PieChart
                            series={[
                                {
                                    data: pieData,
                                    innerRadius: 75,
                                    outerRadius: 100,
                                    highlightScope: { fade: 'global', highlight: 'item' },
                                },
                            ]}
                            colors={rows.map((r) => r.color)}
                            height={260}
                            width={260}
                            hideLegend
                        >
                            <PieCenterLabel primaryText={formatK(total)} secondaryText="Total" />
                        </PieChart>
                    ) : (
                        <Box sx={{ height: 260, width: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                                No data to display
                            </Typography>
                        </Box>
                    )}
                </Box>

                {total > 0 &&
                    rows.map((r) => (
                        <Stack key={r.name} direction="row" gap={2} pb={2}>
                            <Box
                                sx={{
                                    width: 10,
                                    height: 10,
                                    borderRadius: '50%',
                                    bgcolor: r.color,
                                    mt: 1,
                                }}
                            />

                            <Stack flexGrow={1} gap={1}>
                                <Stack direction="row" justifyContent="space-between">
                                    <Typography variant="body2" fontWeight={500}>
                                        {r.name}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {r.pctLabel} ({r.count})
                                    </Typography>
                                </Stack>

                                <LinearProgress
                                    variant="determinate"
                                    value={r.pct} // ✅ decimal ok (0–100)
                                    sx={{
                                        [`& .${linearProgressClasses.bar}`]: {
                                            backgroundColor: r.color,
                                        },
                                    }}
                                />
                            </Stack>
                        </Stack>
                    ))}
            </CardContent>
        </Card>
    );
}

ChartUserByStatus.propTypes = {
    title: PropTypes.string,
    documents: PropTypes.array.isRequired,
    startDate: PropTypes.any,
    endDate: PropTypes.any,
    dateField: PropTypes.string,
    statusField: PropTypes.string,
};

ChartUserByStatus.defaultProps = {
    title: 'Success Rate',
    dateField: 'started', // will fallback to startedISO/startedAt/timestamp automatically
    statusField: 'status',
};
