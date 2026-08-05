jest.mock('mongoose', () => {
  const mockConnect = jest.fn();
  const mockDisconnect = jest.fn();
  return {
    connect: mockConnect,
    disconnect: mockDisconnect,
    connection: {
      on: jest.fn(),
      host: 'localhost',
      port: '27017',
      name: 'testdb'
    }
  };
});

jest.mock('../../src/config/env', () => ({
  MONGODB_URI: 'mongodb://localhost:27017/test'
}));

jest.mock('../../src/utils/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn()
  }
}));

const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../../src/config/db');
const { logger } = require('../../src/utils/logger');

describe('Database Config', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('connectDB', () => {
    it('should connect to MongoDB and log success', async () => {
      mongoose.connect.mockResolvedValue({
        connection: { host: 'localhost', port: 27017, name: 'testdb' }
      });

      const conn = await connectDB();

      expect(mongoose.connect).toHaveBeenCalledWith('mongodb://localhost:27017/test');
      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining('MongoDB connected')
      );
      expect(conn).toBeDefined();
    });

    it('should log error and exit on connection failure', async () => {
      const mockExit = jest.spyOn(process, 'exit').mockImplementation(() => {});
      mongoose.connect.mockRejectedValue(new Error('Connection refused'));

      await connectDB();

      expect(logger.error).toHaveBeenCalledWith(
        expect.stringContaining('MongoDB connection error')
      );
      expect(mockExit).toHaveBeenCalledWith(1);
      mockExit.mockRestore();
    });
  });

  describe('disconnectDB', () => {
    it('should disconnect and log success', async () => {
      mongoose.disconnect.mockResolvedValue(undefined);

      await disconnectDB();

      expect(mongoose.disconnect).toHaveBeenCalled();
      expect(logger.info).toHaveBeenCalledWith('MongoDB disconnected gracefully');
    });

    it('should log error on disconnection failure', async () => {
      mongoose.disconnect.mockRejectedValue(new Error('Disconnect failed'));

      await disconnectDB();

      expect(logger.error).toHaveBeenCalledWith(
        expect.stringContaining('MongoDB disconnection error')
      );
    });
  });
});
