// import fs from "fs"
// import path from "path"
// import { faker } from "@faker-js/faker"

// const roles = ["supervisor", "operator", "mechanic", "driver", "technician", "engineer"]
// const statuses = ["active", "inactive"]
// const genders = ["male", "female"]

// const employees = Array.from({ length: 100 }, (_, index) => ({
//   id: index + 1,
//   name: faker.person.fullName(),
//   nik: parseInt(faker.number.bigInt({ min: 1000000000000000, max: 9999999999999999 }).toString()),
//   phone: parseInt(faker.phone.number('08##########')),
//   email: faker.internet.email(),
//   status: faker.helpers.arrayElement(statuses),
//   gender: faker.helpers.arrayElement(genders),
//   role: faker.helpers.arrayElement(roles),
// }))

// fs.writeFileSync(
//   path.join(__dirname, "employees.json"),
//   JSON.stringify(employees, null, 2)
// )

// console.log("✅ Employee data generated.")