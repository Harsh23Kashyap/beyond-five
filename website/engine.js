export function predict(parameters, members) {
  return parameters.length === 3
    ? parameters[0] / members ** parameters[1] + parameters[2]
    : parameters[0] / members + parameters[1];
}
export function select(data, family, method, removed = "none") {
  const result = data.results.find(
    (r) => r.family === family && r.method === method,
  );
  if (!result) throw new Error("Unknown configuration");
  const fit =
    removed === "none"
      ? result.fit
      : result.deletions.find((d) => d.removed === Number(removed));
  if (!fit || !fit.parameters) throw new Error("Saved fit unavailable");
  const observations = data.observations.filter((r) => r.family === family);
  return {
    family,
    method,
    removed,
    fit,
    observations,
    result,
    values: observations.map((r) => ({
      members: r.members,
      observed: r.loss,
      use:
        r.members > 5
          ? "Held out"
          : r.members === Number(removed)
            ? "Removed"
            : "Fitting",
      prediction: predict(fit.parameters, r.members),
      absolute_error: Math.abs(predict(fit.parameters, r.members) - r.loss),
    })),
  };
}
