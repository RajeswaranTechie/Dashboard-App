// ManualReasonsChart.jsx (FIXED)

import * as React from 'react';
import PropTypes from 'prop-types';
import dayjs from 'dayjs';
import { useTheme } from '@mui/material/styles';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import { LineChart } from '@mui/x-charts/LineChart';

function AreaGradient({ color, id }) {
    return (
        <defs>
            <linearGradient id={id} x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor={color} stopOpacity={0.5} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
        </defs>
    );
}

AreaGradient.propTypes = {
    color: PropTypes.string.isRequired,
    id: PropTypes.string.isRequired,
};

function toDayKey(isoLike) {
    if (!isoLike) return null;
    const d = dayjs(isoLike);
    if (!d.isValid()) return null;
    return d.format('YYYY-MM-DD');
}

function prettyLabel(dayKey) {
    return dayjs(dayKey).format('DD MMM');
}

const REASONS = [
    { key: 'compliance', label: 'Compliance' },
    { key: 'masterdata', label: 'Masterdata' },
    { key: 'processing', label: 'Processing' },
    { key: 'unknown', label: 'Unknown' },
];

export default function ManualReasonsChart({ rows, dateWindow, title, subtitle }) {
    const theme = useTheme();

    const { xLabels, seriesData, totalsByReason } = React.useMemo(() => {
        const byDay = new Map();

        for (const r of rows || []) {
            // ✅ prefer ISO for reliable parsing
            const key = toDayKey(r?.startedISO) ?? toDayKey(r?.started);
            if (!key) continue;

            const mr = r?.manualReasons ?? r?.documents?.manual_reasons ?? {};
            if (!byDay.has(key)) {
                byDay.set(key, { compliance: 0, masterdata: 0, processing: 0, unknown: 0 });
            }

            const agg = byDay.get(key);
            agg.compliance += Number(mr?.compliance ?? 0);
            agg.masterdata += Number(mr?.masterdata ?? 0);
            agg.processing += Number(mr?.processing ?? 0);
            agg.unknown += Number(mr?.unknown ?? 0);
        }

        const dayKeys =
            Array.isArray(dateWindow) && dateWindow.length
                ? dateWindow.map((d) => dayjs(d).format('YYYY-MM-DD'))
                : Array.from(byDay.keys()).sort();

        const labels = dayKeys.map(prettyLabel);

        const totals = { compliance: 0, masterdata: 0, processing: 0, unknown: 0 };
        const dataByReason = {};
        for (const { key } of REASONS) dataByReason[key] = [];

        for (const dk of dayKeys) {
            const v = byDay.get(dk) || { compliance: 0, masterdata: 0, processing: 0, unknown: 0 };
            for (const { key } of REASONS) {
                const val = Number(v[key] || 0);
                dataByReason[key].push(val);
                totals[key] += val;
            }
        }

        return { xLabels: labels, seriesData: dataByReason, totalsByReason: totals };
    }, [rows, dateWindow]);

    const totalAll =
        totalsByReason.compliance +
        totalsByReason.masterdata +
        totalsByReason.processing +
        totalsByReason.unknown;

    const colorPalette = [
        theme.palette.primary.light,
        theme.palette.primary.main,
        theme.palette.primary.dark,
        theme.palette.grey[700],
    ];

    const gradients = [
        { id: 'compliance', color: colorPalette[2] },
        { id: 'masterdata', color: colorPalette[1] },
        { id: 'processing', color: colorPalette[0] },
        { id: 'unknown', color: colorPalette[3] },
    ];

    const series = [
        {
            id: 'compliance',
            label: 'Compliance',
            showMark: false,
            curve: 'linear',
            stack: 'total',
            area: true,
            stackOrder: 'ascending',
            data: seriesData.compliance || [],
        },
        {
            id: 'masterdata',
            label: 'Masterdata',
            showMark: false,
            curve: 'linear',
            stack: 'total',
            area: true,
            stackOrder: 'ascending',
            data: seriesData.masterdata || [],
        },
        {
            id: 'processing',
            label: 'Processing',
            showMark: false,
            curve: 'linear',
            stack: 'total',
            area: true,
            stackOrder: 'ascending',
            data: seriesData.processing || [],
        },
        {
            id: 'unknown',
            label: 'Unknown',
            showMark: false,
            curve: 'linear',
            stack: 'total',
            area: true,
            stackOrder: 'ascending',
            data: seriesData.unknown || [],
        },
    ];

    return (
        <Card
            variant="outlined"
            sx={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
            }}
        >


            <CardContent>
                <Typography component="h2" variant="subtitle2" gutterBottom>
                    {title || 'Manual Reasons'}
                </Typography>


                <Stack sx={{ justifyContent: 'space-between' }}>
                    <Typography variant="h4" component="p">
                        {totalAll}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {subtitle || 'Manual reasons per day for the selected period'}
                    </Typography>
                </Stack>

                {totalAll > 0 ? (
                    <LineChart
                        colors={colorPalette}
                        xAxis={[
                            {
                                scaleType: 'point',
                                data: xLabels,
                                tickInterval: (index, i) => (i + 1) % 5 === 0,
                                height: 24,
                            },
                        ]}
                        yAxis={[{ width: 50 }]}
                        series={series}
                        height={250}
                        margin={{ left: 0, right: 20, top: 20, bottom: 0 }}
                        grid={{ horizontal: true }}
                        sx={{
                            '& .MuiAreaElement-series-compliance': { fill: "url('#compliance')" },
                            '& .MuiAreaElement-series-masterdata': { fill: "url('#masterdata')" },
                            '& .MuiAreaElement-series-processing': { fill: "url('#processing')" },
                            '& .MuiAreaElement-series-unknown': { fill: "url('#unknown')" },
                        }}
                        hideLegend
                    >
                        {gradients.map((g) => (
                            <AreaGradient key={g.id} color={g.color} id={g.id} />
                        ))}
                    </LineChart>
                ) : (
                    <Box
                        sx={{
                            height: 250,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Typography variant="body2" color="text.secondary">
                            No data to display
                        </Typography>
                    </Box>
                )}
            </CardContent>
        </Card>
    );
}

ManualReasonsChart.propTypes = {
    rows: PropTypes.array.isRequired,
    dateWindow: PropTypes.array,
    title: PropTypes.string,
    subtitle: PropTypes.string,
};

ManualReasonsChart.defaultProps = {
    title: 'Manual Reasons',
    subtitle: 'Manual reasons per day for the selected period',
    dateWindow: null,
};
