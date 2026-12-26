const { expect } = require('chai');

const { get, set, toCamelCase, toSnakeCase, toKebabCase } = require('../../lib/helpers');

describe('Helpers', () => {
  describe('get', () => {
    const object = { a: { b: [{ c: 1 }] }, simple: 2, empty: null };

    it('should get a value by path', () => {
      expect(get(object, 'simple')).to.equal(2);
      expect(get(object, 'a.b[0].c')).to.equal(1);
      expect(get(object, 'a,b,0,c')).to.equal(1);
    });

    it('should return the default value when the path does not exist', () => {
      expect(get(object, 'missing', 'default')).to.equal('default');
      expect(get(object, 'a.missing.c', 'default')).to.equal('default');
      expect(get(object, '', 'default')).to.equal('default');
      expect(get(undefined, 'simple', 'default')).to.equal('default');
      expect(get(undefined, 'a.b', 'default')).to.equal('default');
    });

    it('should return null when the path reaches a null value', () => {
      expect(get(object, 'empty', 'default')).to.equal(null);
      expect(get(object, 'empty.b', 'default')).to.equal(null);
    });
  });

  describe('set', () => {
    it('should do nothing if it is not an object', () => {
      const object = 1;
      set(object, 'exist', true);
      expect(object).to.equal(1);
    });

    it('should set a value by path', () => {
      const object = { exist: {} };
      set(object, 'exist', true);
      set(object, 'a[0].b.c', 4);
      set(object, ['x', '0', 'y', 'z'], 5);
      expect(object).to.deep.equal({
        exist: true,
        a: [
          {
            b: {
              c: 4,
            },
          },
        ],
        x: [
          {
            y: {
              z: 5,
            },
          },
        ],
      });
    });

    it('should set keys named constructor or prototype as own properties', () => {
      const object = {};
      set(object, 'constructor', 1);
      set(object, 'a.constructor.prototype.b', 2);
      set(object, 'prototype', 3);
      expect(object).to.have.own.property('constructor', 1);
      expect(object).to.have.own.property('prototype', 3);
      expect(object.a).to.have.own.property('constructor');
      expect(object.a.constructor.prototype).to.deep.equal({ b: 2 });
      expect(Object.prototype).to.not.have.own.property('b');
    });

    it('should not pollute Object.prototype', () => {
      [
        '__proto__.polluted',
        'constructor.prototype.polluted',
        ['__proto__', 'polluted'],
        'a.__proto__.polluted',
      ].forEach((path) => {
        const object = {};
        set(object, path, true);
        expect({}.polluted).to.equal(undefined);
        expect(Object.prototype).to.not.have.own.property('polluted');
      });
    });
  });

  describe('toCamelCase', () => {
    it('should not choke on non-alpha characters', () => {
      expect(toCamelCase('*')).to.equal('*');
    });
  });

  describe('toSnakeCase', () => {
    it('should not choke on non-alphanumeric characters', () => {
      expect(toSnakeCase('*')).to.equal('*');
    });
  });

  describe('toKebabCase', () => {
    it('should not choke on non-alphanumeric characters', () => {
      expect(toKebabCase('*')).to.equal('*');
    });
  });
});
