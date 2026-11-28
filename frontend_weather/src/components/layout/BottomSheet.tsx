// @packages
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Collapse from "@mui/material/Collapse";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

type Props = {
  id: string;
  open: boolean;
  onToggle: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export function BottomSheet({
  id,
  open,
  onToggle,
  title,
  subtitle,
  children,
}: Props) {
  return (
    <Paper
      component="aside"
      elevation={8}
      sx={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 4,
        borderRadius: "16px 16px 0 0",
        overflow: "hidden",
        bgcolor: "background.default",
      }}
    >
      <ButtonBase
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={id}
        sx={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 2,
          pt: 1.5,
          pb: 1,
          textAlign: "left",
          position: "relative",
          bgcolor: "background.paper",
          borderBottom: open ? 1 : 0,
          borderColor: "divider",
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            top: 6,
            left: "50%",
            transform: "translateX(-50%)",
            width: 36,
            height: 4,
            borderRadius: 2,
            bgcolor: "grey.400",
          }}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h1" component="h1" noWrap>
            {title}
          </Typography>
          {subtitle && (
            <Typography
              variant="caption"
              noWrap
              sx={{ display: "block", color: "text.secondary" }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
        {open ? <ExpandMoreIcon /> : <ExpandLessIcon />}
      </ButtonBase>
      <Collapse in={open}>
        <Box id={id} sx={{ maxHeight: "65dvh", overflowY: "auto", p: 2 }}>
          {children}
        </Box>
      </Collapse>
    </Paper>
  );
}
