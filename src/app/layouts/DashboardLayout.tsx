import { alpha } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import { Outlet } from "react-router-dom";

import AppNavbar from "../../features/dashboard/components/AppNavbar";
import SideMenu from "../../features/dashboard/components/SideMenu";
import AppTheme from "../../shared/theme/AppTheme";
import {
  chartsCustomizations,
  datePickersCustomizations,
  treeViewCustomizations,
} from "../../features/dashboard/theme/customizations";

import { DashboardStateProvider } from "../../features/dashboard/state/DashboardState";

const xThemeComponents = {
  ...chartsCustomizations,
  ...datePickersCustomizations,
  ...treeViewCustomizations,
};

export default function DashboardLayout() {
  return (
    <AppTheme themeComponents={xThemeComponents}>
      <CssBaseline enableColorScheme />
      <Box sx={{ display: "flex" }}>
        <SideMenu />
        <AppNavbar />

        {/* Main content */}
        <Box
          component="main"
          sx={(theme) => ({
            flexGrow: 1,
            backgroundColor: theme.vars
              ? `rgba(${theme.vars.palette.background.defaultChannel} / 1)`
              : alpha(theme.palette.background.default, 1),
            overflow: "auto",
          })}
        >
          <Stack
            spacing={2}
            sx={{
              alignItems: "center",
              mx: 3,
              pb: 5,
              mt: { xs: 8, md: 0 },
            }}
          >
            {/* ✅ Persist dashboard data across page navigation */}
            <DashboardStateProvider>
              <Outlet />
            </DashboardStateProvider>
          </Stack>
        </Box>
      </Box>
    </AppTheme>
  );
}
