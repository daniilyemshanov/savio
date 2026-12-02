export function cx(styles, ...values) {
  const classes = [];
  const append = (value) => {
    if (!value) return;
    if (Array.isArray(value)) {
      value.forEach(append);
      return;
    }
    if (typeof value === "object") {
      Object.entries(value).forEach(([name, enabled]) => enabled && append(name));
      return;
    }
    if (typeof value !== "string") return;
    value.split(/\s+/).filter(Boolean).forEach((name) => {
      classes.push(styles?.[name] || name);
    });
  };
  values.forEach(append);
  return classes.join(" ");
}
