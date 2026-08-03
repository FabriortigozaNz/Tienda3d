import { Schema, model } from "mongoose";

const authSchema = new Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
   role: { type: String, enum: ["admin", "user"], default: "user" },
}, {
  versionKey: false
})

const Auth = model("Auth", authSchema)

export { Auth }