import { Box, Inline, Link, Menu, MenuItem } from "@stripe/ui-extension-sdk/ui";

export const TIME_HORIZONS = {
  "4": "Last 4 weeks",
  "12": "Last 12 weeks",
  "52": "Last 12 months",
} as const;

/** Number of weeks of data to show, as a string key of `TIME_HORIZONS`. */
export type TimeHorizon = keyof typeof TIME_HORIZONS;

export const DEFAULT_TIME_HORIZON: TimeHorizon = "4";

function isTimeHorizon(value: string): value is TimeHorizon {
  return Object.hasOwn(TIME_HORIZONS, value);
}

type TimeHorizonMenuProps = {
  value: TimeHorizon;
  onChange: (value: TimeHorizon) => void;
};

export function TimeHorizonMenu({ value, onChange }: TimeHorizonMenuProps) {
  return (
    <Menu
      onAction={(key) => {
        const next = String(key);
        if (isTimeHorizon(next)) onChange(next);
      }}
      trigger={
        <Link>
          <Box
            css={{
              stack: "x",
              alignY: "center",
              gap: "xsmall",
              paddingX: "small",
              paddingY: "xxsmall",
              borderRadius: "rounded",
              borderColor: "neutral",
              borderStyle: "solid",
              borderWidth: 1,
              font: "caption",
            }}
          >
            <Inline css={{ color: "secondary", fontWeight: "semibold" }}>
              Date range
            </Inline>
            <Inline css={{ color: "secondary" }}>|</Inline>
            <Inline css={{ fontWeight: "semibold" }}>
              {TIME_HORIZONS[value]}
            </Inline>
          </Box>
        </Link>
      }
    >
      {Object.entries(TIME_HORIZONS).map(([id, label]) => (
        <MenuItem key={id} id={id}>
          {label}
        </MenuItem>
      ))}
    </Menu>
  );
}
