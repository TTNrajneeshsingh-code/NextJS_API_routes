import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const dataFilePath = path.join(process.cwd(), "data.json");

export async function GET() {
  try {
    const fileContents = await fs.readFile(dataFilePath, "utf8");
    const data = JSON.parse(fileContents);
    return NextResponse.json(data.teachers, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to read data" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const newTeacher = await request.json();
    const fileContents = await fs.readFile(dataFilePath, "utf8");
    const data = JSON.parse(fileContents);

    const newId = `t${data.teachers.length + 1}`;
    const teacherToAdd = { id: newId, ...newTeacher };

    data.teachers.push(teacherToAdd);
    await fs.writeFile(dataFilePath, JSON.stringify(data, null, 2), "utf8");

    return NextResponse.json(teacherToAdd, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to add teacher" },
      { status: 500 },
    );
  }
}
