import type { FieldErrors, FieldValues, Resolver } from 'react-hook-form';
import type { z } from 'zod';

type ErrorTree = Record<string, unknown>;

function place(
  tree: ErrorTree,
  path: readonly PropertyKey[],
  error: { type: string; message: string },
) {
  let node = tree;
  path.forEach((segment, index) => {
    const key = String(segment);
    if (index === path.length - 1) {
      node[key] ??= error;
      return;
    }
    node[key] ??= {};
    node = node[key] as ErrorTree;
  });
}

/**
 * react-hook-form resolver for a Zod schema. Schema messages are message keys (`required`, `pricePositive`, …) that
 * the form translates, so validation text stays in messages/*.json.
 */
export function zodResolver<T extends FieldValues>(schema: z.ZodType<T>): Resolver<T> {
  return async (values) => {
    const result = await schema.safeParseAsync(values);
    if (result.success) return { values: result.data, errors: {} };
    const errors: ErrorTree = {};
    for (const issue of result.error.issues) {
      place(errors, issue.path.length > 0 ? issue.path : ['root'], {
        type: issue.code,
        message: issue.message,
      });
    }
    return { values: {}, errors: errors as FieldErrors<T> };
  };
}
