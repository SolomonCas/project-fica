import type{ LayoutConfig } from "../types/screen";

// Flat array per player count — no portrait/landscape split.
// Users pick their preferred layout visually from the layout picker.
export const LAYOUTS: Record<number, LayoutConfig[]> = {
  1: [
    {
      tiles: [{ style: { width: "100%", height: "100%" }, rotation: 0 }],
      fab: "bottom-center",
    },
    {
      tiles: [{ style: { width: "100%", height: "100%" }, rotation: 180 }],
      fab: "bottom-center",
    },
    {
      tiles: [{ style: { width: "100%", height: "100%" }, rotation: 90 }],
      fab: "bottom-center",
    },
    {
      tiles: [{ style: { width: "100%", height: "100%" }, rotation: 270 }],
      fab: "bottom-center",
    },
  ],

  2: [
    {
      tiles: [
        { style: { width: "100%", height: "50%" }, rotation: 180 },
        { style: { width: "100%", height: "50%" }, rotation: 0 },
      ],
      fab: "center",
    },
    {
      tiles: [
        { style: { width: "100%", height: "50%" }, rotation: 90 },
        { style: { width: "100%", height: "50%" }, rotation: 270 },
      ],
      fab: "center",
    },
    {
      tiles: [
        { style: { width: "100%", height: "50%" }, rotation: 90 },
        { style: { width: "100%", height: "50%" }, rotation: 90 },
      ],
      fab: "center",
    },
    {
      tiles: [
        { style: { width: "100%", height: "50%" }, rotation: 270 },
        { style: { width: "100%", height: "50%" }, rotation: 270 },
      ],
      fab: "center",
    },
    {
      tiles: [
        { style: { width: "100%", height: "50%" }, rotation: 0 },
        { style: { width: "100%", height: "50%" }, rotation: 0 },
      ],
      fab: "center",
    },
  ],

  3: [
    {
      tiles: [
        { style: { width: "50%", height: "60%" }, rotation: 90 },
        { style: { width: "50%", height: "60%" }, rotation: 270 },
        { style: { width: "100%", height: "40%" }, rotation: 0 },
      ],
      fab: { top: "60%", left: "50%" },
    },
    // Top player full-width, bottom two split
    {
      tiles: [
        { style: { width: "100%", height: "40%" }, rotation: 180 },
        { style: { width: "50%", height: "60%" }, rotation: 90 },
        { style: { width: "50%", height: "60%" }, rotation: 270 },
      ],
      fab: { top: "40%", left: "50%" },
    },
    // Three columns
    {
      tiles: [
        { style: { width: "50%", height: "50%" }, rotation: 90 },
        { style: { width: "50%", height: "50%" }, rotation: 270 },
        { style: { width: "50%", height: "50%" }, rotation: 90 },
      ],
      fab: "center",
    },
    {
      tiles: [
        { style: { width: "50%", height: "50%" }, rotation: 90 },
        { style: { width: "50%", height: "50%" }, rotation: 270 },
        {
          style: {
            position: "absolute",
            bottom: 0,
            right: 0,
            width: "50%",
            height: "50%",
          },
          rotation: 270,
        },
      ],
      fab: "center",
    },
    {
      tiles: [
        {
          style: {
            position: "absolute",
            top: 0,
            left: 0,
            width: "50%",
            height: "50%",
          },
          rotation: 90,
        },
        {
          style: {
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "50%",
            height: "50%",
          },
          rotation: 90,
        },
        {
          style: {
            position: "absolute",
            bottom: 0,
            right: 0,
            width: "50%",
            height: "50%",
          },
          rotation: 270,
        },
      ],
      fab: "center",
    },
    {
      tiles: [
        {
          style: {
            position: "absolute",
            top: 0,
            right: 0,
            width: "50%",
            height: "50%",
          },
          rotation: 270,
        },
        {
          style: {
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "50%",
            height: "50%",
          },
          rotation: 90,
        },
        {
          style: {
            position: "absolute",
            bottom: 0,
            right: 0,
            width: "50%",
            height: "50%",
          },
          rotation: 270,
        },
      ],
      fab: "center",
    },
  ],

  4: [
    // 2x2 grid — opposing players face each other
    {
      tiles: [
        { style: { width: "50%", height: "50%" }, rotation: 90 },
        { style: { width: "50%", height: "50%" }, rotation: 270 },
        { style: { width: "50%", height: "50%" }, rotation: 90 },
        { style: { width: "50%", height: "50%" }, rotation: 270 },
      ],
      fab: "center",
    },
  ],
};