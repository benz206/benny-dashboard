/** Serialisable result returned by every mutation server action. Defined in its
 *  own runtime-free module so client forms can import the type safely. */
export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; needsPower?: boolean };
