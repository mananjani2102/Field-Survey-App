const ID_PREFIX = "SRV";
const RANDOM_LENGTH = 4;

export function generateId() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random()
    .toString(36)
    .substring(2, 2 + RANDOM_LENGTH)
    .toUpperCase();
  return `${ID_PREFIX}-${timestamp}-${random}`;
}
