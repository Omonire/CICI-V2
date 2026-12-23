export const VISIT_TRANSITIONS: Record<string, string[]> = {
  registered: ['vitals_pending', 'cancelled'],
  vitals_pending: ['vitals_completed', 'cancelled'],
  vitals_completed: ['ready_for_doctor'],
  ready_for_doctor: ['in_consultation'],
  in_consultation: ['completed', 'vitals_pending'],
  completed: [],
  cancelled: [],
};

export const APPOINTMENT_TRANSITIONS: Record<string, string[]> = {
  scheduled: ['checked_in', 'cancelled', 'no_show'],
  checked_in: ['completed', 'cancelled', 'no_show'],
  completed: [],
  cancelled: [],
  no_show: [],
};

export const LAB_TRANSITIONS: Record<string, string[]> = {
  requested: ['sample_collected', 'cancelled'],
  sample_collected: ['in_progress'],
  in_progress: ['result_ready'],
  result_ready: ['verified'],
  verified: [],
  cancelled: [],
};

export const RX_TRANSITIONS: Record<string, string[]> = {
  pending: ['paid', 'cancelled'],
  paid: ['dispensed'],
  dispensed: [],
  cancelled: [],
};

export const ADMISSION_TRANSITIONS: Record<string, string[]> = {
  requested: ['active', 'cancelled'],
  active: ['discharged'],
  discharged: [],
  cancelled: [],
};

export const INVOICE_TRANSITIONS: Record<string, string[]> = {
  pending: ['partially_paid', 'paid', 'cancelled'],
  partially_paid: ['paid', 'cancelled'],
  paid: [],
  cancelled: [],
};

export function canTransition(map: Record<string, string[]>, from: string, to: string) {
  if (from === to) return true;
  return (map[from] || []).includes(to);
}

export function assertTransition(map: Record<string, string[]>, from: string, to: string, label: string) {
  if (!canTransition(map, from, to)) {
    throw Object.assign(new Error(`Invalid ${label} transition: '${from}' -> '${to}'`), { statusCode: 400, code: 'INVALID_TRANSITION' });
  }
}
