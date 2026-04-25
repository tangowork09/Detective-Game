/**
 * Parking lot (Rush Hour) levels. Each car: id, x, y, length (2|3), axis.
 * Red Mustang has id "red" and axis "h"; goal is to slide it off the east edge.
 */

export interface Car {
  id: string;
  x: number;
  y: number;
  len: 2 | 3;
  axis: 'h' | 'v';
  isPlayer?: boolean;
}

export interface Level {
  size: number; // grid is size x size
  exitRow: number; // y of exit on east edge
  cars: Car[];
}

export const LEVELS: Record<'detective' | 'sleuth' | 'phantom', Level> = {
  detective: {
    size: 6,
    exitRow: 2,
    cars: [
      { id: 'red', x: 1, y: 2, len: 2, axis: 'h', isPlayer: true },
      { id: 'a', x: 0, y: 0, len: 2, axis: 'v' },
      { id: 'b', x: 3, y: 1, len: 3, axis: 'h' },
      { id: 'c', x: 5, y: 0, len: 3, axis: 'v' },
      { id: 'd', x: 0, y: 4, len: 3, axis: 'h' },
    ],
  },
  sleuth: {
    size: 6,
    exitRow: 2,
    cars: [
      { id: 'red', x: 1, y: 2, len: 2, axis: 'h', isPlayer: true },
      { id: 'a', x: 0, y: 0, len: 3, axis: 'h' },
      { id: 'b', x: 3, y: 0, len: 2, axis: 'v' },
      { id: 'c', x: 4, y: 0, len: 2, axis: 'v' },
      { id: 'd', x: 5, y: 0, len: 3, axis: 'v' },
      { id: 'e', x: 3, y: 3, len: 2, axis: 'h' },
      { id: 'f', x: 0, y: 3, len: 2, axis: 'v' },
      { id: 'g', x: 1, y: 4, len: 3, axis: 'h' },
      { id: 'h', x: 4, y: 4, len: 2, axis: 'v' },
    ],
  },
  phantom: {
    size: 6,
    exitRow: 2,
    cars: [
      { id: 'red', x: 0, y: 2, len: 2, axis: 'h', isPlayer: true },
      { id: 'a', x: 0, y: 0, len: 3, axis: 'h' },
      { id: 'b', x: 3, y: 0, len: 2, axis: 'v' },
      { id: 'c', x: 4, y: 0, len: 2, axis: 'v' },
      { id: 'd', x: 5, y: 0, len: 3, axis: 'v' },
      { id: 'e', x: 2, y: 1, len: 2, axis: 'v' },
      { id: 'f', x: 3, y: 2, len: 3, axis: 'h' },
      { id: 'g', x: 0, y: 3, len: 2, axis: 'v' },
      { id: 'h', x: 1, y: 4, len: 2, axis: 'h' },
      { id: 'i', x: 3, y: 4, len: 2, axis: 'v' },
      { id: 'j', x: 4, y: 5, len: 2, axis: 'h' },
    ],
  },
};
