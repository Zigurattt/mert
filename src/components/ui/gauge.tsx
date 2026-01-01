import React from "react"

const sizes = {
  tiny: 20,
  small: 32,
  medium: 64,
  large: 128
};

type TArcPriority = "default" | "equal";

interface GaugeProps {
  size?: keyof typeof sizes;
  value: number;
  colors?: { [name: string]: string };
  showValue?: boolean;
  arcPriority?: TArcPriority;
  indeterminate?: boolean;
}

const gapPercent = {
  tiny: 9,
  small: 6,
  medium: 5,
  large: 5
};

const rotate = {
  primary: {
    default: {
      tiny: `-rotate-90`,
      small: `-rotate-90`,
      medium: `-rotate-90`,
      large: `-rotate-90`
    },
    equal: {
      tiny: `rotate-[calc(-90deg_+_(0.5*9*3.6deg))]`,
      small: `rotate-[calc(-90deg_+_(0.5*6*3.6deg))]`,
      medium: `rotate-[calc(-90deg_+_(0.5*5*3.6deg))]`,
      large: `rotate-[calc(-90deg_+_(0.5*5*3.6deg))]`
    }
  },
  secondary: {
    default: {
      tiny: `rotate-[calc(1turn_-_90deg_-_(9*3.6deg))]`,
      small: `rotate-[calc(1turn_-_90deg_-_(6*3.6deg))]`,
      medium: `rotate-[calc(1turn_-_90deg_-_(5*3.6deg))]`,
      large: `rotate-[calc(1turn_-_90deg_-_(5*3.6deg))]`
    },
    equal: {
      tiny: `rotate-[calc(1turn_-_90deg_-_(0.5*9*3.6deg))]`,
      small: `rotate-[calc(1turn_-_90deg_-_(0.5*6*3.6deg))]`,
      medium: `rotate-[calc(1turn_-_90deg_-_(0.5*5*3.6deg))]`,
      large: `rotate-[calc(1turn_-_90deg_-_(0.5*5*3.6deg))]`
    }
  }
};

const defaultColors = {
  "0": "#e2162a",
  "34": "#ffae00",
  "68": "#00ac3a"
};

export const Gauge = ({
  size = "medium",
  value,
  colors = defaultColors,
  showValue = false,
  arcPriority = "default",
  indeterminate = false
}: GaugeProps) => {
  const r = size === "tiny" ? 42.5 : 45;
  const circumference = 2 * r * Math.PI;
  
  // Get the color based on value threshold
  const getColor = () => {
    if (colors?.primary) return colors.primary;
    const thresholds = Object.keys(colors).map(Number).sort((a, b) => a - b);
    let selectedColor = colors["0"];
    for (const threshold of thresholds) {
      if (value >= threshold) {
        selectedColor = colors[threshold.toString()];
      }
    }
    return selectedColor;
  };
  
  const primary = getColor();

  return (
    <div
      className="relative"
      style={{ width: sizes[size], height: sizes[size] }}
    >
      <svg
        viewBox="0 0 100 100"
        width={sizes[size]}
        height={sizes[size]}
        className="block"
      >
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={size === "tiny" ? 15 : 10}
          className={`text-gray-alpha-400 ${rotate.secondary[arcPriority][size]}`}
          style={{ transformOrigin: "50% 50%" }}
          strokeDasharray={`${(circumference * (100 - gapPercent[size])) / 100} ${circumference}`}
        />
        {(value > 0 || arcPriority === "equal") && !indeterminate && (
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={primary}
            strokeWidth={size === "tiny" ? 15 : 10}
            className={`${rotate.primary[arcPriority][size]}`}
            style={{ transformOrigin: "50% 50%" }}
            strokeDasharray={`${(circumference * Math.max(value, gapPercent[size])) / 100} ${circumference}`}
            strokeLinecap="round"
          />
        )}
      </svg>
      {showValue && size !== "tiny" && !indeterminate && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="text-gray-1000 font-medium"
            style={{
              fontSize: size === "small" ? "0.625rem" : size === "medium" ? "0.875rem" : "1.5rem"
            }}
          >
            {value}
          </span>
        </div>
      )}
      {indeterminate && (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            viewBox="0 0 100 100"
            width={sizes[size]}
            height={sizes[size]}
            className="animate-spin"
          >
            <circle
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke={primary}
              strokeWidth={size === "tiny" ? 15 : 10}
              className="-rotate-90"
              style={{ transformOrigin: "50% 50%" }}
              strokeDasharray={`${circumference * 0.25} ${circumference}`}
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
};
