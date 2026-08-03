describe('Swagger Config', () => {
  it('should export valid swagger options', () => {
    const options = require('../../src/config/swagger');
    expect(options).toBeDefined();
    expect(options.definition).toBeDefined();
    expect(options.apis).toBeDefined();
  });

  it('should have correct OpenAPI version', () => {
    const options = require('../../src/config/swagger');
    expect(options.definition.openapi).toBe('3.0.0');
  });

  it('should have correct info', () => {
    const options = require('../../src/config/swagger');
    expect(options.definition.info.title).toBe('Node.js Express API');
    expect(options.definition.info.version).toBe('1.0.0');
  });

  it('should have security schemes', () => {
    const options = require('../../src/config/swagger');
    expect(options.definition.components.securitySchemes.bearerAuth).toBeDefined();
  });

  it('should have schemas', () => {
    const options = require('../../src/config/swagger');
    const schemas = options.definition.components.schemas;
    expect(schemas.Product).toBeDefined();
    expect(schemas.User).toBeDefined();
    expect(schemas.LoginInput).toBeDefined();
    expect(schemas.ContactInput).toBeDefined();
    expect(schemas.Error).toBeDefined();
  });
});
