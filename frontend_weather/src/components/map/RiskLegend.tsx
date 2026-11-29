// @packages
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useState } from "react";

// @scripts
import { useIsPhone } from "../../hooks/useIsPhone";
import { RISK_COLORS, RISK_LABELS, UNKNOWN_RISK_COLOR } from "../../theme";
import { RISK_LEVELS } from "../../utils/schemas";

function Swatch({
  color,
  hollow = false,
}: {
  color: string;
  hollow?: boolean;
}) {
  return (
    <Box
      sx={{
        width: 12,
        height: 12,
        borderRadius: "50%",
        boxSizing: "border-box",
        bgcolor: hollow ? "#ffffff" : color,
        border: hollow ? `2px solid ${color}` : "none",
      }}
    />
  );
}

export function RiskLegend({ gapsMiles }: { gapsMiles: number[] | null }) {
  const isPhone = useIsPhone();
  const [unfolded, setUnfolded] = useState(false);
  const open = !isPhone || unfolded;

  return (
    <Paper
      elevation={2}
      sx={{
        position: "absolute",
        top: 12,
        left: 12,
        zIndex: 2,
        px: 1.5,
        py: 1,
        maxWidth: 180,
      }}
    >
      {isPhone ? (
        <ButtonBase
          onClick={() => setUnfolded(!unfolded)}
          aria-expanded={unfolded}
          aria-controls="risk-legend-levels"
          sx={{ gap: 0.5, mb: open ? 0.5 : 0, borderRadius: 1 }}
        >
          <Typography variant="caption" sx={{ fontWeight: 700 }}>
            {unfolded ? "Weather risk" : "Risk"}
          </Typography>
          {unfolded ? (
            <ExpandLessIcon fontSize="small" />
          ) : (
            <ExpandMoreIcon fontSize="small" />
          )}
        </ButtonBase>
      ) : (
        <Typography
          variant="caption"
          sx={{ fontWeight: 700, display: "block", mb: 0.5 }}
        >
          Weather risk
        </Typography>
      )}
      {open && (
        <Box id="risk-legend-levels">
          <Stack spacing={0.25}>
            {RISK_LEVELS.map((level) => (
              <Stack
                key={level}
                direction="row"
                spacing={1}
                sx={{ alignItems: "center" }}
              >
                <Swatch color={RISK_COLORS[level]} />
                <Typography variant="caption">{RISK_LABELS[level]}</Typography>
              </Stack>
            ))}
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Swatch color={UNKNOWN_RISK_COLOR} hollow />
              <Typography variant="caption">No data</Typography>
            </Stack>
          </Stack>
          {gapsMiles !== null && gapsMiles.length > 0 && (
            <Typography
              variant="caption"
              sx={{ display: "block", mt: 0.75, color: "text.secondary" }}
            >
              Weather sampled every {gapsMiles.join(", ")} mi in turn
            </Typography>
          )}
        </Box>
      )}
    </Paper>
  );
}
