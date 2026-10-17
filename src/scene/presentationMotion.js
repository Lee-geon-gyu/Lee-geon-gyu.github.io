import {ease} from './interactionModel.js';

export const DETAIL_HANDOFF=.48;
export const detailExpansion=progress=>ease((progress-DETAIL_HANDOFF)/(1-DETAIL_HANDOFF));
export const detailOpacity=progress=>ease((progress-DETAIL_HANDOFF)/.18);
