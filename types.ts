export type Point = {
    x: string;
    y: string;
};

export type TriangleDimensions = {
    pointA: Point;
    pointB: Point;
    pointC: Point;
};

export type CalculationHistory = {
    shape: string;
    perimeter: string;
    calculation: string;
    timestamp: string;
};

export type ShapeType = 'triangle';