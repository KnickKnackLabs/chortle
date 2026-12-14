import Type from "typebox";

export type Entry = Type.Static<typeof Entry>;
export const Entry = Type.Object({
  socketPath: Type.String(),
});

export type Response = Type.Static<typeof Response>;
export const Response = Type.Union([
  Type.Literal("accepted"),
  Type.Literal("busy"),
  Type.TemplateLiteral([Type.Literal("error: "), Type.String()]),
]);

export const MESSAGE_DELIMITER = "\0";
