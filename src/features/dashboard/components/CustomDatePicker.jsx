import * as React from 'react';
import dayjs from 'dayjs';

import { useForkRef } from '@mui/material/utils';
import Button from '@mui/material/Button';
import CalendarTodayRoundedIcon from '@mui/icons-material/CalendarTodayRounded';

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useParsedFormat, usePickerContext, useSplitFieldProps } from '@mui/x-date-pickers';

/**
 * Custom field that renders as a MUI Button instead of a TextField.
 * We must be careful not to forward picker-only props to the DOM (<button>).
 */
function ButtonField(props) {
  const { forwardedProps } = useSplitFieldProps(props, 'date');
  const pickerContext = usePickerContext();

  // Remove props that should NOT end up on the underlying DOM element
  const {
    slotProps,
    slots,
    ownerState,
    inputRef,
    ...buttonProps
  } = forwardedProps;

  // Combine refs: DatePicker triggerRef + rootRef + possible inputRef
  const handleRef = useForkRef(pickerContext.triggerRef, pickerContext.rootRef, inputRef);

  const parsedFormat = useParsedFormat();
  const valueStr =
    pickerContext.value == null
      ? parsedFormat
      : pickerContext.value.format(pickerContext.fieldFormat);

  return (
    <Button
      {...buttonProps}
      variant="outlined"
      ref={handleRef}
      size="small"
      startIcon={<CalendarTodayRoundedIcon fontSize="small" />}
      sx={{ minWidth: 'fit-content' }}
      onClick={() => pickerContext.setOpen((prev) => !prev)}
    >
      {pickerContext.label ?? valueStr}
    </Button>
  );
}

export default function CustomDatePicker() {
  const [value, setValue] = React.useState(dayjs('2023-04-17'));

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
<DatePicker
  value={value}
  label={value == null ? null : value.format('MMM DD, YYYY')}
  onChange={(newValue) => setValue(newValue)}
  slots={{ field: ButtonField }}
  slotProps={{
    previousIconButton: {
      size: 'small',
      sx: { mr: 1 }, // ✅ space to the right of the left arrow
    },
    nextIconButton: {
      size: 'small',
      sx: { ml: 1 }, // ✅ space to the left of the right arrow
    },
  }}
  views={['day', 'month', 'year']}
/>

    </LocalizationProvider>
  );
}
