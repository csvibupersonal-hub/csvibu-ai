declare module "node:sqlite" {
  export class DatabaseSync {
    constructor(path: string)
    exec(sql: string): void
    prepare(sql: string): StatementSync
    close(): void
    changes: number
    lastInsertRowid: number
  }
  export class StatementSync {
    run(...params: any[]): void
    get(...params: any[]): any
    all(...params: any[]): any[]
  }
}
