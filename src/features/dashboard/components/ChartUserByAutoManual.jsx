// ChartUserByAutoManual.jsx (FULL UPDATED)
// ✅ Sums autoOk vs manual across ALL runs (rows)
// ✅ Uses robust fallbacks: autoOk/manual OR documents.auto_ok/manual
// ✅ No "0" when no data (shows "No data to display")
// ✅ Percentages with 2 decimals + progress bars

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
    'hsl(220, 70%, 52%)', // Auto
    'hsl(40, 90%, 55%)',  // Manual
];

function formatK(n) {
    if (n >= 1000) return `${(n / 1000).toFixed(1).replace('.0', '')}K`;
    return String(n);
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

export default function ChartUserByAutoManual({ runs, title }) {
    const { auto, manual, total } = React.useMemo(() => {
        let autoSum = 0;
        let manualSum = 0;

        for (const r of runs || []) {
            autoSum += Number(r?.autoOk ?? r?.documents?.auto_ok ?? 0);
            manualSum += Number(r?.manual ?? r?.documents?.manual ?? 0);
        }

        return {
            auto: autoSum,
            manual: manualSum,
            total: autoSum + manualSum,
        };
    }, [runs]);

    const pieData = [
        { label: 'Auto', value: auto },
        { label: 'Manual', value: manual },
    ].filter((x) => x.value > 0);

    const rows = [
        { name: 'Auto', count: auto, color: colors[0] },
        { name: 'Manual', count: manual, color: colors[1] },
    ].map((x) => {
        const pct = total ? (x.count / total) * 100 : 0;
        return {
            ...x,
            pct,
            pctLabel: `${pct.toFixed(2)}%`,
        };
    });

    return (
        <Card
            variant="outlined"
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
            }}
        >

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
                            colors={colors}
                            height={260}
                            width={260}
                            hideLegend
                        >
                            <PieCenterLabel primaryText={formatK(total)} secondaryText="Total" />
                        </PieChart>
                    ) : (
                        <Box
                            sx={{
                                height: 260,
                                width: 260,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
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
                                    value={r.pct}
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

ChartUserByAutoManual.propTypes = {
    title: PropTypes.string,
    runs: PropTypes.array.isRequired,
};

ChartUserByAutoManual.defaultProps = {
    title: 'Auto vs Manual',
};
