import { useState } from "react";
import type { Vector3 } from "../../domain/entities/Vector3";
import type { VectorDimension } from "../../domain/entities/VectorDimension";
import { DEFAULT_APPLIED_FORCES, getDefaultAppliedForce } from "../constants/vectorMechanicsConstants";
import { VECTOR_MECHANICS_DEFINITION_MODES, type VectorMechanicsDefinitionMode } from "../models/VectorMechanicsDefinitionMode";
import { vectorDefinitionService } from "../services/vectorMechanicsComposition";
import { vectorCollectionResizeService } from "../services/vectorCollectionComposition";

/** Manages the applied forces shown in the vector-mechanics laboratory. */
export function useVectorMechanicsState() {
  const [forces, setForces] = useState<readonly Vector3[]>(DEFAULT_APPLIED_FORCES);
  const [dimension, setDimension] = useState<VectorDimension>(3);
  const [revision, setRevision] = useState(0);
  const [definitionMode, setDefinitionMode] = useState<VectorMechanicsDefinitionMode>(VECTOR_MECHANICS_DEFINITION_MODES.unitVector);
  const updateForce = (index: number, axis: keyof Vector3, value: number) => {
    if (!Number.isFinite(value)) return;
    setForces((current) => current.map((force, itemIndex) => itemIndex === index ? { ...force, [axis]: value } : force));
  };
  const replaceForce = (index: number, value: Vector3) => setForces((current) => current.map((force, itemIndex) => itemIndex === index ? value : force));
  const setVectorCount = (count: number) => setForces((current) => vectorCollectionResizeService.resize(current, count, getDefaultAppliedForce));
  const updatePolar = (index: number, magnitude: number, azimuth: number, elevation: number) => replaceForce(index, vectorDefinitionService.fromMagnitudeDirection(magnitude, azimuth, dimension === 3 ? elevation : 0));
  const changeDimension = (value: VectorDimension) => setDimension(value);
  const reset = () => { setForces(DEFAULT_APPLIED_FORCES); setRevision((current) => current + 1); };
  return { forces, dimension, definitionMode, revision, updateForce, replaceForce, updatePolar, setVectorCount, setDefinitionMode, changeDimension, reset };
}
