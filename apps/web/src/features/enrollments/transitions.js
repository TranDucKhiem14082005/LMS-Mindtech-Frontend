export const TRANSITIONS = {
  pending: ['granted', 'confirmed', 'rejected', 'cancelled'],
  confirmed: ['granted', 'cancelled'],
  granted: ['revoked'],
  revoked: ['granted'],
  rejected: ['pending'],
  cancelled: ['pending'],
};
export const TRANSFERABLE = ['pending', 'confirmed', 'granted'];

export const classNote = (enrollment) => (enrollment.class ? `Đã xếp vào "${enrollment.class.name}".` : 'Chưa xếp lớp.');
