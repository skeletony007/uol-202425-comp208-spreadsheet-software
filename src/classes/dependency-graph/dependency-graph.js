/**
 * A "cause" track paths through the dependency graph (so we can remove them
 * easily), and a "dependent" relies on a "source".
 *
 * We need to be able to:
 *
 * - Get a tree based on a source
 * - Delete a tree/path based on a cause
 * - Paths are only removed once all causes are gone
 *
 * @class
 * @classdesc High-level depencency graph data strucure
 */
class DependencyGraph {
  /** @type {Map<any, Set<any>>} */
  #dependencies = new Map();

  /** @type {Map<any, any[]>} */
  #sourcesByCause = new Map();

  /** @type {Map<any, Set<any>>} */
  #causesBySource = new Map();

  /**
   * @param {any} cause
   * @returns {any[]} sources
   */
  #getSourcesByCause(cause) {
    if (!this.#sourcesByCause.has(cause)) this.#sourcesByCause.set(cause, []);
    return this.#sourcesByCause.get(cause);
  }

  /**
   * @param {any} source
   * @returns {Set<any>} causes
   */
  #getCausesBySource(source) {
    if (!this.#causesBySource.has(source)) this.#causesBySource.set(source, new Set());
    return this.#causesBySource.get(source);
  }

  /**
   * @param {any} cause
   * @param {any} source
   * @returns {this}
   */
  #addSourceByCause(cause, source) {
    this.#getSourcesByCause(cause).push(source);
    this.#getCausesBySource(source).add(cause);

    return this;
  }

  /**
   * Adds a dependency
   *
   * @param {any} dependent Relies on `source`
   * @param {any} source
   * @param {any} cause
   * @returns {this}
   */
  addDependency(dependent, source, cause) {
    if (!this.#dependencies.has(source)) {
      this.#dependencies.set(source, new Set());
    }

    this.#dependencies.get(source).add(dependent);
    this.#addSourceByCause(cause, source);

    return this;
  }

  /**
   * Removes dependencies by cause
   *
   * The **ONLY** exposed way to remove dependencies. Cleans up memory/unused objects.
   *
   * @param {any} cause
   * @returns {this}
   */
  removeDependenciesByCause(cause) {
    // NOTE: This is why getSourcesByCause() returns an Array instead of a Set
    this.#getSourcesByCause(cause).forEach((source) => {
      const sourceCauses = this.#getCausesBySource(source);

      // NOTE: This is why getCausesBySource() returns an Set instead of a Array
      sourceCauses.delete(cause);

      if (sourceCauses.size === 0) {
        this.#causesBySource.delete(source);
        this.#dependencies.delete(source);
      }
    });

    this.#sourcesByCause.delete(cause);

    return this;
  }

  /**
   * Gets all dependents for a given source (in the whole graph).
   *
   * @param {any} source
   * @returns {any[]} All dependents
   */
  getDependentsBySource(source) {
    const dependencies = this.#dependencies;

    if (!dependencies.has(source)) return [];

    return Array.from(dependencies.get(source))
      .map((dependent) => [dependent, ...this.getDependentsBySource(dependent)])
      .flat();
  }
}
