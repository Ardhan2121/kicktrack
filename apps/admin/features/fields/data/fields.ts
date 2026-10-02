import { fieldsDataSchema, type FieldsData } from "@repo/contracts/fields";

const fields = fieldsDataSchema.parse({
  types: [
    { id: "type-a", name: "Tipe A", isActive: true },
    { id: "type-b", name: "Tipe B", isActive: true },
  ],
  units: [
    { id: "unit-a1", fieldTypeId: "type-a", name: "A1", isActive: true },
    { id: "unit-a2", fieldTypeId: "type-a", name: "A2", isActive: true },
    {
      id: "unit-a3",
      fieldTypeId: "type-a",
      name: "A3",
      isActive: false,
    },
    { id: "unit-b1", fieldTypeId: "type-b", name: "B1", isActive: true },
    { id: "unit-b2", fieldTypeId: "type-b", name: "B2", isActive: true },
  ],
});

export function getFields(): FieldsData {
  return {
    types: fields.types.map((fieldType) => ({ ...fieldType })),
    units: fields.units.map((unit) => ({ ...unit })),
  };
}
