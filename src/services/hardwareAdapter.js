class HardwareAdapter {
  constructor(dataSource) {
    this.dataSource = dataSource;
  }

  async getJumpData() {
    return this.dataSource.getJumpData();
  }
}

module.exports = {
  HardwareAdapter
};
