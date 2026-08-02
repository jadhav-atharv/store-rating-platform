/**
 * Get an environment variable.
 *
 * Throws an error if the variable is missing or empty.
 *
 * @param {string} key - Environment variable name.
 * @returns {string}
 * @throws {Error}
 */
const checkEnvVariable = (key) => {
  const value = process.env[key];

  if (value === undefined || value === null || value.toString().trim() === '') {
    console.error(`Environment variable "${key}" is missing.`);
    throw new Error(`Environment variable "${key}" is missing.`);
  }

  return value;
};

module.exports = {
  checkEnvVariable,
};
