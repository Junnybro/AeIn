/**
 * Live2D Cubism Core 타입 선언
 * 전역 JavaScript 라이브러리로 로드되는 Live2DCubismCore에 대한 타입 정의
 */

declare namespace Live2DCubismCore {
  export type csmLogFunction = (message: string) => void;

  export namespace Version {
    export function csmGetVersion(): number;
    export function csmGetLatestMocVersion(): number;
    export function csmGetMocVersion(moc: Moc, mocBytes: ArrayBuffer | number): number;
  }

  export namespace Logging {
    export function csmSetLogFunction(logFunction: csmLogFunction): void;
    export function csmGetLogFunction(): csmLogFunction | null;
  }

  export namespace Memory {
    export function initializeAmountOfMemory(size: number): void;
  }

  export class Moc {
    _ptr: number;
    constructor(mocBytes: ArrayBuffer);
    hasMocConsistency(mocBytes: ArrayBuffer): number;
    _release(): void;
    static fromArrayBuffer(buffer: ArrayBuffer): Moc | null;
  }

  export class Model {
    _ptr: number;
    parameters: any;
    parts: any;
    drawables: any;
    canvasinfo: any;
    constructor(moc: Moc);
    static fromMoc(moc: Moc): Model | null;
    getCanvasWidth(): number;
    getCanvasHeight(): number;
    update(): void;
    saveParameters(): void;
    loadParameters(): void;
    addParameterValueById(id: any, value: number, weight?: number): void;
    release(): void;
  }

  export namespace Utils {
    export function hasIsDoubleSidedBit(flag: number): boolean;
    export function hasVertexPositionsDidChangeBit(flag: number): boolean;
    export function hasBlendAdditiveBit(flag: number): boolean;
    export function hasBlendMultiplicativeBit(flag: number): boolean;
    export function hasIsInvertedMaskBit(flag: number): boolean;
    export function hasIsVisibleBit(flag: number): boolean;
    export function hasVisibilityDidChangeBit(flag: number): boolean;
    export function hasOpacityDidChangeBit(flag: number): boolean;
    export function hasRenderOrderDidChangeBit(flag: number): boolean;
    export function hasBlendColorDidChangeBit(flag: number): boolean;
  }

  export type csmParameterType = number;

  export const MocVersion_Unknown: number;
  export const MocVersion_30: number;
  export const MocVersion_33: number;
  export const MocVersion_40: number;
  export const MocVersion_42: number;
  export const MocVersion_50: number;
}

declare var Live2DCubismCore: typeof Live2DCubismCore;

