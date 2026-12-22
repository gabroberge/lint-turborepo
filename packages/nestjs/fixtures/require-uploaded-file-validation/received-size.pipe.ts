import type { PipeTransform } from "@nestjs/common";

interface ReceivedFile {
	size: number;
}

/** Prints the size of the file the pipes of a route are given, which shows the file was received in full. */
export class ReceivedSize implements PipeTransform {
	public constructor(private readonly route: string) {}

	public transform(file: ReceivedFile): ReceivedFile {
		console.log(`${this.route}: the pipes are given ${file.size} bytes`);

		return file;
	}
}
