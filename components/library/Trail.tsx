import { Isolated } from "@/components/i18n/Isolated";

/** Category names from the top down. Each is isolated, so that mixed scripts keep their order. */
export function Trail({ names }: { names: string[] }) {
  return names.map((name, index) => (
    <span key={index}>
      {index > 0 && " / "}
      <Isolated>{name}</Isolated>
    </span>
  ));
}
