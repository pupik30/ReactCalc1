import {ShapeType} from "./types";

export interface ShapeConfig {
    name: string;
    formula: string;
    inputs: Array<{
        key: string;
        placeholder: string;
        label: string;
    }>;
}

export const shapeConfigs: Record<ShapeType, ShapeConfig> = {
    triangle: {
        name: 'Треугольник',
        formula: 'P = AB + BC + CA',
        inputs: [
            { key: 'pointA.x', placeholder: 'X координата', label: 'Точка A (x)' },
            { key: 'pointA.y', placeholder: 'Y координата', label: 'Точка A (y)' },
            { key: 'pointB.x', placeholder: 'X координата', label: 'Точка B (x)' },
            { key: 'pointB.y', placeholder: 'Y координата', label: 'Точка B (y)' },
            { key: 'pointC.x', placeholder: 'X координата', label: 'Точка C (x)' },
            { key: 'pointC.y', placeholder: 'Y координата', label: 'Точка C (y)' },
        ]
    }
};