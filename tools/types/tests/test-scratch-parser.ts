import unpack from '@sailfish/parser';

unpack('{}', false, (error, unpacked) => {
  if (error) {
    console.error(error);
  } else {
    const [target, zip] = unpacked;
  }
});
