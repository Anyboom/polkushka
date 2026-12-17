/** Схемы форм авторизации (valibot) — те же правила, что валидирует бэкенд.
 *  Порядок полей в схеме = порядок фокуса при ошибках отправки. */
import * as v from "valibot";

export const LoginSchema = v.object({
  login: v.pipe(v.string(), v.trim(), v.nonEmpty("Введите логин или email")),
  password: v.pipe(
    v.string(),
    v.nonEmpty("Введите пароль"),
    v.minLength(8, "Пароль — минимум 8 символов"),
  ),
});

export const RegisterSchema = v.pipe(
  v.object({
    name: v.pipe(
      v.string(),
      v.trim(),
      v.nonEmpty("Введите имя"),
      v.maxLength(40, "Имя — до 40 символов"),
    ),
    username: v.pipe(
      v.string(),
      v.trim(),
      v.regex(/^[a-z0-9_]{3,20}$/, "Логин — латиница, цифры и _, 3–20 символов"),
    ),
    email: v.pipe(v.string(), v.trim(), v.nonEmpty("Введите email"), v.email("Некорректный email")),
    password: v.pipe(
      v.string(),
      v.nonEmpty("Введите пароль"),
      v.minLength(8, "Пароль — минимум 8 символов"),
    ),
    confirm: v.pipe(v.string(), v.nonEmpty("Повторите пароль")),
  }),
  v.partialCheck(
    [["password"], ["confirm"]],
    ({ password, confirm }) => password === confirm,
    "Пароли не совпадают",
  ),
);

export type LoginInput = v.InferInput<typeof LoginSchema>;
export type LoginOutput = v.InferOutput<typeof LoginSchema>;
export type RegisterOutput = v.InferOutput<typeof RegisterSchema>;
