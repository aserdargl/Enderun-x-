import { UnitVectorExpressionParser } from "../../domain/services/UnitVectorExpressionParser";
import { VectorDefinitionService } from "../../domain/services/VectorDefinitionService";
import { VectorMechanicsService } from "../../domain/services/VectorMechanicsService";
import { ForceMotionService } from "../../domain/services/ForceMotionService";
import { VectorMechanicsPlotService } from "./VectorMechanicsPlotService";

export const vectorMechanicsService = new VectorMechanicsService();
export const forceMotionService = new ForceMotionService();
export const vectorDefinitionService = new VectorDefinitionService();
export const unitVectorExpressionParser = new UnitVectorExpressionParser();
export const vectorMechanicsPlotService = new VectorMechanicsPlotService();
